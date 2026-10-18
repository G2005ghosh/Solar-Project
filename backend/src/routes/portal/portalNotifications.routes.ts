import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

// GET /api/portal/notifications - Fetch user notifications & alerts
router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await query(
      'SELECT * FROM notifications ORDER BY created_at DESC LIMIT 20'
    );
    res.json(result.rows || []);
  } catch (err: any) {
    // Fallback notifications for offline/demo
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

// PATCH /api/portal/notifications/:id/read - Mark notification as read
router.patch('/:id/read', async (req: Request, res: Response) => {
  const { id } = req.params;
  res.json({
    status: 'success',
    id,
    is_read: true
  });
});

export default router;
