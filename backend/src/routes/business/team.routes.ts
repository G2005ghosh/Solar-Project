import { Router, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { col, deleteById, escapeRegex, findMany, insertDoc, routeParam, updateById } from '../../config/db';
import { hashPassword } from '../../utils/password';
import { normalizeRole } from '../../utils/access';

const router = Router();
const ASSIGNABLE_ROLES = new Set(['installer', 'business', 'customer']);

router.get('/', async (req: Request, res: Response) => {
  try {
    const rows = await findMany('users', {}, { sort: { created_at: 1 } });
    res.json(rows.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status || 'Active',
      created_at: user.created_at,
      phone: user.phone,
    })));
  } catch (err) {
    console.error('Error fetching team members:', err);
    res.status(500).json({ error: 'Failed to fetch team members' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, email, role, password, phone, status } = req.body;

    if (!email || !name) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    let requestedRole = normalizeRole(role || 'Installer');
    let specialization = req.body.specialization || '';
    if (requestedRole !== 'admin' && !ASSIGNABLE_ROLES.has(requestedRole)) {
      specialization = String(role);
      requestedRole = 'installer';
    }
    if (requestedRole === 'admin' && normalizeRole(req.user?.role) !== 'admin') {
      return res.status(403).json({ error: 'Only administrators can create admin users' });
    }

    const users = await col('users');
    const existing = await users.findOne({
      email: { $regex: `^${escapeRegex(String(email).trim())}$`, $options: 'i' },
    });
    if (existing) {
      return res.status(409).json({ error: 'A team member with this email already exists' });
    }

    const hashed = await hashPassword(String(password));
    const created = await insertDoc('users', randomUUID(), {
      email: String(email).toLowerCase().trim(),
      name,
      role: requestedRole === 'installer' ? 'Installer' : (role || 'Installer'),
      specialization,
      status: status || 'Active',
      password: hashed,
      phone: phone || '',
      location: req.body.location || '',
    });

    res.status(201).json({
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      status: created.status,
      phone: created.phone,
      created_at: created.created_at,
    });
  } catch (err) {
    console.error('Error creating team member:', err);
    res.status(500).json({ error: 'Failed to create team member' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await deleteById('users', routeParam(req.params.id));
    res.json({ success: true, message: 'Member removed successfully' });
  } catch (err) {
    console.error('Error deleting team member:', err);
    res.status(500).json({ error: 'Failed to delete team member' });
  }
});

router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const updated = await updateById('users', routeParam(req.params.id), {
      status: req.body.status || 'Active',
    });
    if (!updated) {
      return res.status(404).json({ error: 'Team member not found' });
    }
    res.json({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      status: updated.status,
    });
  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ error: 'Failed to update member status' });
  }
});

export default router;
