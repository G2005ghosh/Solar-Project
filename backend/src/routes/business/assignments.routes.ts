import { Router, Request, Response } from 'express';
import { findMany } from '../../config/db';
import { assignTechnicianToProject } from '../../services/assignment.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const rows = await findMany('assignments', {}, { sort: { created_at: -1 }, limit: 50 });
    res.json(rows);
  } catch (err) {
    console.error('Error listing assignments:', err);
    res.status(500).json({ error: 'Failed to list assignments' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const projectId = req.body.projectId || req.body.project_id;
    const technicianId = req.body.technicianId || req.body.techId || req.body.technician_id;
    const task = req.body.task || req.body.techName;
    const fieldStatus = req.body.status || req.body.fieldStatus;

    if (!projectId || !technicianId) {
      return res.status(400).json({ error: 'projectId and technicianId are required' });
    }

    const result = await assignTechnicianToProject({
      projectId: String(projectId),
      technicianId: String(technicianId),
      task,
      fieldStatus,
      assignedBy: req.user?.id,
    });

    res.status(201).json({
      success: true,
      id: result.assignment.id,
      projectId: result.project?.id,
      technicianId: result.technician.id,
      technicianName: result.technician.name,
      task: result.assignment.task,
      status: result.assignment.status,
      project: result.project,
      assignment: result.assignment,
    });
  } catch (err: any) {
    const status = err?.status || 500;
    res.status(status).json({ error: err?.message || 'Failed to create assignment' });
  }
});

export default router;
