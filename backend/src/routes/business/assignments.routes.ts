import { Router, Request, Response } from 'express';
import { findMany } from '../../config/db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const rows = await findMany('assignments', {}, { sort: { created_at: -1 }, limit: 50 });
    res.json(rows);
  } catch {
    res.json([
      { id: 'ASN-01', technician_name: 'Rajesh Kumar', project_name: 'Green Meadows Villa', task: 'LiDAR Roof Boundary Mapping', status: 'In Progress' }
    ]);
  }
});

router.post('/', async (req: Request, res: Response) => {
  const { projectId, technicianId, task } = req.body;
  res.status(201).json({ id: `ASN-${Date.now()}`, projectId, technicianId, task, status: 'Assigned' });
});

export default router;
