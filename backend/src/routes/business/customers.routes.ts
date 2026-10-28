import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const resDb = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.address, u.city, u.state, u.pincode, u.created_at, u.updated_at, u.role, 
              COALESCE(u.status, 'Active') as status,
              COALESCE(u.lead_status, 'Qualified') as lead_status,
              COALESCE(u.source, 'Direct Customer Registration') as source,
              u.device, u.browser, u.os, u.ip_address, u.referrer_url, u.landing_page,
              u.survey_slot, u.survey_date, u.property_type, u.notes,
              (SELECT count(*) FROM projects p WHERE p.user_id = u.id) as project_count
       FROM users u
       WHERE u.role = 'Customer' OR u.role IS NULL OR u.lead_status IS NOT NULL
       ORDER BY COALESCE(u.updated_at, u.created_at) DESC 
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
      `SELECT id, name, email, phone, address, city, state, pincode, created_at, role,
              COALESCE(status, 'Active') as status,
              COALESCE(lead_status, 'Qualified') as lead_status,
              COALESCE(source, 'Direct Customer Registration') as source,
              device, browser, os, ip_address, referrer_url, landing_page,
              survey_slot, survey_date, property_type, notes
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

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const cleanId = String(rawId || '').replace(/^(CUST-|LD-)/i, '').toLowerCase();

    // 1. Delete associated projects if any
    await query(`DELETE FROM projects WHERE user_id::text = $1 OR user_id::text ILIKE $2`, [cleanId, `${cleanId}%`]);

    // 2. Delete user record
    const deleteRes = await query(
      `DELETE FROM users 
       WHERE id::text = $1 OR id::text ILIKE $2 OR LOWER(email) = LOWER($1)
       RETURNING id, name, email`,
      [cleanId, `${cleanId}%`]
    );

    if (deleteRes.rows.length > 0) {
      return res.json({
        success: true,
        message: 'Customer / lead deleted successfully',
        deleted: deleteRes.rows[0]
      });
    }

    return res.status(404).json({ error: 'Customer / lead not found' });
  } catch (err: any) {
    console.error('Error deleting customer:', err);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

export default router;
