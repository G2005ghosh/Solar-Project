import { randomUUID } from 'crypto';
import { col, escapeRegex, insertDoc, updateById } from './db';
import { hashPassword } from '../utils/password';

export async function ensureSuperAdmin(): Promise<{
  applied: boolean;
  created: boolean;
  reason?: string;
}> {
  const email = (process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD || '';
  const role = process.env.SUPER_ADMIN_ROLE || 'Admin';

  if (!email || !password || password.length < 8) {
    return { applied: false, created: false, reason: 'missing-env' };
  }

  const users = await col('users');
  const existing = await users.findOne({
    email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' },
  });
  const hashed = await hashPassword(password);

  if (existing) {
    await updateById('users', String(existing._id), {
      role,
      password: hashed,
      name: existing.name || 'Super Administrator',
    });
    return { applied: true, created: false };
  }

  await insertDoc('users', randomUUID(), {
    email,
    name: 'Super Administrator',
    role,
    password: hashed,
    status: 'Active',
  });
  return { applied: true, created: true };
}
