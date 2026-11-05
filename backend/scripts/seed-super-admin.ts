import { randomUUID } from 'crypto';
import { closeDb, col, escapeRegex, insertDoc, updateById } from '../src/config/db';
import { hashPassword } from '../src/utils/password';

async function main() {
  try {
    const email = process.env.SUPER_ADMIN_EMAIL;
    const password = process.env.SUPER_ADMIN_PASSWORD;
    if (!email || !password || password.length < 8) {
      throw new Error('Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD (min 8 chars) before seeding.');
    }

    const users = await col('users');
    const name = 'Super Administrator';
    const role = process.env.SUPER_ADMIN_ROLE || 'Admin';
    const hashed = await hashPassword(password);

    const existing = await users.findOne({
      email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' },
    });

    const saved = existing
      ? await updateById('users', String(existing._id), { role, password: hashed, name })
      : await insertDoc('users', randomUUID(), {
          email,
          name,
          role,
          password: hashed,
          address: 'ApnaSolar Headquarters, Tech Park',
          city: 'New Delhi',
          state: 'Delhi',
          pincode: '110001',
        });

    console.log('SUPER_ADMIN_UPSERTED:', {
      id: saved?.id,
      email: saved?.email,
      name: saved?.name,
      role: saved?.role,
    });
  } catch (err: unknown) {
    console.error('ERROR:', err);
    process.exitCode = 1;
  } finally {
    await closeDb();
  }
}

main();
