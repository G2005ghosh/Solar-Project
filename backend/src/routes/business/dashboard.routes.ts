import { Router, Request, Response } from 'express';
import { insightsService } from '../../services/insights.service';

const router = Router();

router.get('/metrics', (req: Request, res: Response) => {
  const kpis = insightsService.getOperationalKPIs();
  res.json({
    activeProjects: 34,
    revenueYtd: 42500000,
    techniciansAvailable: 8,
    ...kpis
  });
});

export default router;
