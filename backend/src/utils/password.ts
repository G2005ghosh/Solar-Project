import bcrypt from 'bcryptjs';
import { updateById } from '../config/db';

const ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

function isBcryptHash(value: string): boolean {
  return value.startsWith('$2a$') || value.startsWith('$2b$') || value.startsWith('$2y$');
}

export async function verifyPassword(plain: string, stored?: string | null): Promise<boolean> {
  if (!plain || !stored) return false;
  if (isBcryptHash(stored)) {
    return bcrypt.compare(plain, stored);
  }
  return false;
}

/** One-time upgrade for legacy plaintext hashes already in MongoDB. */
export async function verifyPasswordAndUpgrade(
  userId: string,
  plain: string,
  stored?: string | null
): Promise<boolean> {
  if (!plain || !stored) return false;
  if (isBcryptHash(stored)) {
    return bcrypt.compare(plain, stored);
  }
  if (stored === plain) {
    const hashed = await hashPassword(plain);
    await updateById('users', userId, { password: hashed });
    return true;
  }
  return false;
}
