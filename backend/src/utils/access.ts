import { Response } from 'express';
import { AuthenticatedUser } from '../middleware/auth.middleware';

export function normalizeRole(role?: string): string {
  const r = (role || '').toLowerCase().replace(/[_-]+/g, ' ').trim();
  if (r === 'citizen') return 'customer';
  if (r === 'super admin' || r === 'superadmin') return 'admin';
  return r;
}

export function isStaff(user?: AuthenticatedUser | null): boolean {
  const r = normalizeRole(user?.role);
  return r === 'admin' || r === 'business';
}

export function ownerScope(user: AuthenticatedUser, field = 'user_id'): Record<string, unknown> {
  if (isStaff(user)) return {};
  return { [field]: user.id };
}

export function ownsResource(
  user: AuthenticatedUser,
  doc: Record<string, unknown> | null | undefined,
  fields: string[] = ['user_id']
): boolean {
  if (!doc) return false;
  if (isStaff(user)) return true;
  const email = (user.email || '').toLowerCase();
  return fields.some((field) => {
    const value = doc[field];
    if (value == null) return false;
    const asString = String(value);
    return asString === String(user.id) || asString.toLowerCase() === email || asString === user.name;
  });
}

export function forbidIfNotOwned(
  res: Response,
  user: AuthenticatedUser,
  doc: Record<string, unknown> | null | undefined,
  fields?: string[]
): boolean {
  if (!doc || !ownsResource(user, doc, fields)) {
    res.status(404).json({ error: 'Not found' });
    return false;
  }
  return true;
}

export function publicErrorMessage(err: unknown): string {
  if (process.env.NODE_ENV === 'production') return 'Internal server error';
  if (err instanceof Error) return err.message;
  return 'Internal server error';
}
