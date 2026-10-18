import { Router, Request, Response } from 'express';
import { projectService } from '../../services/project.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const projects = await projectService.getAllProjects();
  res.json(projects);
});

router.get('/:id', async (req: Request, res: Response) => {
  const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const project = await projectService.getProjectById(idParam || '');
  res.json(project);
});

export default router;
