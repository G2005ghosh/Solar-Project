import { Router, Request, Response } from 'express';

const router = Router();

router.get('/assigned', (req: Request, res: Response) => {
  res.json([
    {
      id: 'JOB-2026-001',
      projectTitle: 'Green Meadows Villa Rooftop',
      address: 'Sector 14, Gurugram',
      stage: 'Rooftop Racking',
      scheduledDate: 'Oct 21, 2026',
      assignedTech: 'Aakash Verma'
    }
  ]);
});

export default router;
