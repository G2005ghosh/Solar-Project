import { Router, Request, Response } from 'express';
import { calculateSolarYield } from '../../utils/solar';

const router = Router();

router.post('/quick-calc', (req: Request, res: Response) => {
  const { kwp = 5, sunHours = 4.8 } = req.body;
  res.json(calculateSolarYield(Number(kwp), Number(sunHours)));
});

export default router;
