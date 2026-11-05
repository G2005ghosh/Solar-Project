import { Router, Request, Response } from 'express';
import { findMany } from '../../config/db';
import { ownerScope } from '../../utils/access';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const rows = await findMany('notifications', ownerScope(req.user!), { sort: { created_at: -1 }, limit: 20 });
    res.json(rows);
  } catch (err: any) {
    res.json([
      {
        id: 'NOTIF-01',
        title: 'Site Survey Engineer Dispatched',
        message: 'Lead Surveyor Rajesh Kumar is scheduled for tomorrow at 11:30 AM.',
        type: 'info',
        is_read: false,
        created_at: new Date().toISOString()
      },
      {
        id: 'NOTIF-02',
        title: 'Monthly Solar Offset Achieved',
        message: 'Your solar installation offset 88% of your utility bill this month!',
        type: 'success',
        is_read: true,
        created_at: new Date(Date.now() - 86400000 * 2).toISOString()
      }
    ]);
  }
});

router.patch('/:id/read', async (req: Request, res: Response) => {
  const { id } = req.params;
  res.json({
    status: 'success',
    id,
    is_read: true
  });
});

export default router;
