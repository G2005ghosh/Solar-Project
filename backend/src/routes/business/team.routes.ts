import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

// GET /api/business/team - Fetch all team members / users from PostgreSQL
router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await query(
      `SELECT id, name, email, role, COALESCE(status, 'Active') as status, created_at, phone
       FROM users 
       ORDER BY created_at ASC`
    );
    res.json(result.rows || []);
  } catch (err: any) {
    console.error('Error fetching team members:', err);
    res.status(500).json({ error: 'Failed to fetch team members' });
  }
});

// POST /api/business/team - Create a new user / team account
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, email, role, password, phone, status } = req.body;

    if (!email || !name) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    // Check if user already exists
    const existing = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'A team member with this email already exists' });
    }

    const assignedRole = role || 'Installer';
    const assignedStatus = status || 'Active';
    const userPass = password || 'ApnaSolar@2026';

    const insertResult = await query(
      `INSERT INTO users (email, name, role, status, password, phone, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, name, email, role, status, phone, created_at`,
      [email, name, assignedRole, assignedStatus, userPass, phone || '']
    );

    res.status(201).json(insertResult.rows[0]);
  } catch (err: any) {
    console.error('Error creating team member:', err);
    res.status(500).json({ error: 'Failed to create team member' });
  }
});

// DELETE /api/business/team/:id - Remove team member
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ success: true, message: 'Member removed successfully' });
  } catch (err: any) {
    console.error('Error deleting team member:', err);
    res.status(500).json({ error: 'Failed to delete team member' });
  }
});

// PATCH /api/business/team/:id/status - Toggle status (Active / Inactive / Pending)
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await query(
      `UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, name, email, role, status`,
      [status || 'Active', id]
    );
    res.json(result.rows[0]);
  } catch (err: any) {
    console.error('Error updating status:', err);
    res.status(500).json({ error: 'Failed to update member status' });
  }
});

export default router;
