import { Router, Request, Response } from 'express';
import { projectService } from '../../services/project.service';
import { query } from '../../config/db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const projects = await projectService.getAllProjects();
  res.json(projects);
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, name, address, size, system_capacity_kw, type, status, assigned_to } = req.body;
    const id = `PRJ-${Math.floor(1000 + Math.random() * 9000)}`;
    const projectName = title || name || 'New Solar Installation';
    const capacity = parseFloat(system_capacity_kw || size || '6.5');
    const projectStatus = status || 'SURVEY_SCHEDULED';

    const insertRes = await query(
      `INSERT INTO projects (id, title, address, status, phase, system_capacity_kw, assigned_to)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [id, projectName, address || 'Plot 10, Sector 4', projectStatus, 'survey', capacity, assigned_to || 'Rajesh Kumar (Lead Tech)']
    );
    res.status(201).json(insertRes.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const project = await projectService.getProjectById(idParam || '');
  res.json(project);
});

router.patch('/:id/assign', async (req: Request, res: Response) => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { assigned_to } = req.body;
    const updateRes = await query(
      'UPDATE projects SET assigned_to = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [assigned_to, idParam]
    );
    res.json(updateRes.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
