import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.json({
    companyName: 'SolarX Technologies Pvt Ltd',
    gstin: '07AAACS1429B1Z2',
    currency: 'INR',
    smsNotificationsEnabled: true,
    emailNotificationsEnabled: true,
    autoDiscomFiling: true
  });
});

export default router;
