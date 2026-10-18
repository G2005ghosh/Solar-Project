import { Router, Request, Response } from 'express';
import { teamService } from '../../services/team.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const members = await teamService.getTechnicians();
  res.json(members);
});

export default router;
