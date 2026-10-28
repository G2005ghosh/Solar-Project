import { Router, Request, Response } from 'express';
import { leadService } from '../../services/lead.service';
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
    res.json([]);
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    // Check by full UUID or prefix match (e.g. if passed LD-0283DF or 0283df54-...)
    const cleanId = String(rawId || '').replace(/^LD-/i, '').toLowerCase();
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
    return res.status(404).json({ error: 'Lead not found' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve lead details' });
  }
});

router.post('/:id/convert', async (req: Request, res: Response) => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const cleanId = String(rawId || '').replace(/^LD-/i, '').toLowerCase();

    // 1. Update user role/status to verified Customer
    const updateRes = await query(
      `UPDATE users 
       SET role = 'Customer', status = 'Active', updated_at = NOW()
       WHERE id::text = $1 OR id::text ILIKE $2 OR LOWER(email) = LOWER($1)
       RETURNING id, name, email, phone, role, status`,
      [cleanId, `${cleanId}%`]
    );

    const convertedUser = updateRes.rows[0];
    const customerId = convertedUser ? convertedUser.id : cleanId;

    // 2. Optionally create or link initial project record if none exists
    const existingProject = await query(
      `SELECT id FROM projects WHERE user_id = $1 LIMIT 1`,
      [customerId]
    );

    let projectId = null;
    if (existingProject.rows.length === 0) {
      const pId = `PRJ-${Math.floor(1000 + Math.random() * 9000)}`;
      const pName = `${convertedUser?.name || 'Customer'} Rooftop Solar System`;
      await query(
        `INSERT INTO projects (id, title, address, status, phase, system_capacity_kw, user_id, assigned_to)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [pId, pName, 'Verified Site Address', 'SURVEY_SCHEDULED', 'survey', 5.0, customerId, 'Rajesh Kumar (Lead Tech)']
      );
      projectId = pId;
    } else {
      projectId = existingProject.rows[0].id;
    }

    res.json({
      success: true,
      message: 'Lead successfully converted to Customer and Solar Project pipeline created.',
      customerId,
      projectId,
      user: convertedUser
    });
  } catch (err: any) {
    console.error('Error converting lead to customer:', err);
    res.status(500).json({ error: 'Failed to convert lead to customer' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const result = await leadService.captureLead(req.body);
  res.status(201).json(result);
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const cleanId = String(rawId || '').replace(/^LD-/i, '').toLowerCase();

    // 1. Delete associated projects or references if any
    await query(`DELETE FROM projects WHERE user_id::text = $1 OR user_id::text ILIKE $2`, [cleanId, `${cleanId}%`]);

    // 2. Delete user/lead from database
    const deleteRes = await query(
      `DELETE FROM users 
       WHERE id::text = $1 OR id::text ILIKE $2 OR LOWER(email) = LOWER($1)
       RETURNING id, name, email`,
      [cleanId, `${cleanId}%`]
    );

    if (deleteRes.rows.length > 0) {
      return res.json({
        success: true,
        message: 'Lead deleted successfully',
        deleted: deleteRes.rows[0]
      });
    }

    return res.status(404).json({ error: 'Lead not found or already deleted' });
  } catch (err: any) {
    console.error('Error deleting lead:', err);
    res.status(500).json({ error: 'Failed to delete lead from database' });
  }
});

export default router;
