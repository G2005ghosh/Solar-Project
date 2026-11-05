import { Router, Request, Response } from 'express';
import { projectService } from '../../services/project.service';
import { insertDoc, routeParam } from '../../config/db';
import { assignTechnicianToProject } from '../../services/assignment.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const projects = await projectService.getAllProjects();
  res.json(projects);
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, name, address, size, system_capacity_kw, status, assigned_to } = req.body;
    const id = `PRJ-${Math.floor(1000 + Math.random() * 9000)}`;
    const projectName = title || name || 'New Solar Installation';
    const capacity = parseFloat(system_capacity_kw || size || '6.5');
    const projectStatus = status || 'SURVEY_SCHEDULED';

    const created = await insertDoc('projects', id, {
      title: projectName,
      address: address || 'Plot 10, Sector 4',
      status: projectStatus,
      phase: 'survey',
      system_capacity_kw: capacity,
      assigned_to: assigned_to || null,
      assigned_user_id: req.body.assigned_user_id || null,
      user_id: req.body.user_id || req.body.customerId || null,
    });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  const project = await projectService.getProjectById(routeParam(req.params.id));
  res.json(project);
});

router.patch('/:id/assign', async (req: Request, res: Response) => {
  try {
    const technicianId = req.body.technicianId || req.body.assigned_user_id;
    if (!technicianId) {
      return res.status(400).json({ error: 'technicianId is required' });
    }
    const result = await assignTechnicianToProject({
      projectId: routeParam(req.params.id),
      technicianId: String(technicianId),
      task: req.body.task,
      fieldStatus: req.body.status || req.body.fieldStatus,
      assignedBy: req.user?.id,
    });
    res.json(result.project);
  } catch (error: any) {
    res.status(error?.status || 500).json({ error: error?.message || 'Failed to update project' });
  }
});

export default router;
