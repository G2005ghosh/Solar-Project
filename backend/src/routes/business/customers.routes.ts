import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const resDb = await query('SELECT id, name, email, phone, address, created_at FROM users WHERE role = $1 OR role IS NULL LIMIT 50', ['Customer']);
    res.json(resDb.rows || []);
  } catch {
    res.json([
      { id: 'CUST-01', name: 'John Doe', email: 'john@example.com', phone: '+91 98221 00991', address: 'Plot 42, Sector 8, Gurugram' }
    ]);
  }
});

export default router;
