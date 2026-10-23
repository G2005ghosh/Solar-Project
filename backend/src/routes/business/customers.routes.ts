import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const resDb = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.address, u.city, u.state, u.pincode, u.created_at, u.role, 
              COALESCE(u.status, 'Active') as status,
              (SELECT count(*) FROM projects p WHERE p.user_id = u.id) as project_count
       FROM users u
       WHERE u.role = 'Customer' OR u.role IS NULL 
       ORDER BY u.created_at DESC 
       LIMIT 50`
    );
    res.json(resDb.rows || []);
  } catch (err) {
    console.error('Error fetching customers:', err);
    res.json([]);
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const cleanId = String(rawId || '').replace(/^(CUST-|LD-)/i, '').toLowerCase();
    const resDb = await query(
      `SELECT id, name, email, phone, address, city, state, pincode, created_at, role 
       FROM users 
       WHERE id::text = $1 OR id::text ILIKE $2 OR LOWER(email) = LOWER($1)
       LIMIT 1`,
      [cleanId, `${cleanId}%`]
    );

    if (resDb.rows.length > 0) {
      return res.json(resDb.rows[0]);
    }
    return res.status(404).json({ error: 'Customer not found' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve customer details' });
  }
});

export default router;
