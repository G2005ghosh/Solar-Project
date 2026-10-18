import { Router, Request, Response } from 'express';
import { financeService } from '../../services/finance.service';

const router = Router();

router.get('/summary', async (req: Request, res: Response) => {
  const summary = await financeService.getSummary();
  res.json(summary);
});

export default router;
