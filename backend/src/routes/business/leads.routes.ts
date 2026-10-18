import { Router, Request, Response } from 'express';
import { leadService } from '../../services/lead.service';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.json([
    { id: 'LED-01', name: 'Dr. Ramesh Nair', phone: '+91 98450 11223', city: 'Bengaluru', status: 'Site Survey Requested', monthlyBill: 8500 }
  ]);
});

router.post('/', async (req: Request, res: Response) => {
  const result = await leadService.captureLead(req.body);
  res.status(201).json(result);
});

export default router;
