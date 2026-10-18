import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.json({
    residentialKwpRate: 52000,
    commercialKwpRate: 46000,
    industrialKwpRate: 41000,
    gstPct: 13.8,
    discomLiaisonFee: 12000
  });
});

export default router;
