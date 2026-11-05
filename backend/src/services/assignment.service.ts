import { randomUUID } from 'crypto';
import { findById, findMany, insertDoc, updateById } from '../config/db';
import { normalizeRole } from '../utils/access';

function isFieldRole(role?: string): boolean {
  const n = normalizeRole(role);
  if (n === 'installer') return true;
  const raw = (role || '').toLowerCase();
  return ['survey', 'field', 'electric', 'structure', 'grid', 'tech'].some((token) => raw.includes(token));
}

export async function assignTechnicianToProject(input: {
  projectId: string;
  technicianId: string;
  task?: string;
  fieldStatus?: string;
  assignedBy?: string;
}) {
  const project = await findById('projects', input.projectId);
  if (!project) {
    const err = new Error('Project not found') as Error & { status?: number };
    err.status = 404;
    throw err;
  }

  const technician = await findById('users', input.technicianId);
  if (!technician || !isFieldRole(String(technician.role))) {
    // #region agent log
    fetch('http://127.0.0.1:7580/ingest/10490f35-be1e-41d5-8a72-d673d710d488',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'e5dfa1'},body:JSON.stringify({sessionId:'e5dfa1',runId:'pre-fix',hypothesisId:'E',location:'backend/src/services/assignment.service.ts:assign',message:'Technician rejected',data:{hasTechnician:Boolean(technician),role:technician?String(technician.role):null,isField:technician?isFieldRole(String(technician.role)):false,techIdLen:String(input.technicianId).length,projectIdLen:String(input.projectId).length},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    const err = new Error('Technician not found') as Error & { status?: number };
    err.status = 404;
    throw err;
  }

  const task = input.task || 'Site survey';
  const fieldStatus = input.fieldStatus || 'Assigned';

  const updatedProject = await updateById('projects', input.projectId, {
    assigned_user_id: String(technician.id),
    assigned_to: technician.name,
    assigned_email: technician.email,
    assignment_task: task,
    field_status: fieldStatus,
  });

  const assignment = await insertDoc('assignments', randomUUID(), {
    project_id: input.projectId,
    project_name: project.title || project.name || input.projectId,
    technician_id: String(technician.id),
    technician_name: technician.name,
    technician_email: technician.email,
    task,
    status: fieldStatus,
    assigned_by: input.assignedBy || null,
  });

  return {
    project: updatedProject,
    assignment,
    technician: {
      id: technician.id,
      name: technician.name,
      email: technician.email,
      role: technician.role,
    },
  };
}

export async function listFieldTechnicians() {
  const users = await findMany('users', {}, { sort: { name: 1 } });
  const technicians = users.filter((user) => isFieldRole(String(user.role)));
  const projects = await findMany('projects', {}, { sort: { updated_at: -1 } });

  return technicians.map((tech) => {
    const assigned = projects.find((project) => String(project.assigned_user_id) === String(tech.id));
    return {
      id: tech.id,
      name: tech.name,
      email: tech.email,
      phone: tech.phone || '',
      role: 'Installer',
      specialization: tech.specialization || tech.role || 'Installer',
      status: assigned ? (assigned.field_status || 'Assigned') : (tech.status || 'Available'),
      location: assigned ? (assigned.address || assigned.title) : (tech.location || 'Unassigned'),
      task: assigned ? (assigned.assignment_task || 'Dispatched') : 'Awaiting project dispatch',
      assignedProjectId: assigned?.id || null,
      assignedProjectTitle: assigned?.title || assigned?.name || null,
    };
  });
}

export { isFieldRole };
