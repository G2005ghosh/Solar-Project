import { Router, Request, Response } from 'express';
import { calculateSolarYield, calculateSubsidy } from '../../utils/solar';

const router = Router();

router.post('/estimate', (req: Request, res: Response) => {
  const { monthlyBill = 6500 } = req.body;
  const kwp = Number(Math.max(1, (Number(monthlyBill) / (8.5 * 120))).toFixed(1));
  const yieldStats = calculateSolarYield(kwp);
  const subsidy = calculateSubsidy(kwp);

  res.json({
    recommendedKwp: kwp,
    subsidy,
    yearlySavings: Math.round(Number(monthlyBill) * 12 * 0.88),
    ...yieldStats
  });
});

export default router;
