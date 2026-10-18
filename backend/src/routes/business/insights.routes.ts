import { Router, Request, Response } from 'express';
import { insightsService } from '../../services/insights.service';

const router = Router();

router.get('/kpis', (req: Request, res: Response) => {
  res.json(insightsService.getOperationalKPIs());
});

export default router;
