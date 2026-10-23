import { pool } from '../src/config/db';

async function main() {
  try {
    const res = await pool.query(
      "SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position"
    );
    console.log('USERS_COLUMNS:', JSON.stringify(res.rows, null, 2));

    const checkPasswordCol = res.rows.some((r: any) => r.column_name === 'password');
    if (!checkPasswordCol) {
      console.log('Adding password column to users table...');
      await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS password VARCHAR(255);');
      console.log('Added password column.');
    }

    // Insert or update super admin
    const email = 'solar@admin.com';
    const password = 'admin1234';
    const name = 'Super Administrator';
    const role = 'Admin';

    const upsertRes = await pool.query(
      `INSERT INTO users (email, name, role, password, address, city, state, pincode)
       VALUES ($1, $2, $3, $4, 'ApnaSolar Headquarters, Tech Park', 'New Delhi', 'Delhi', '110001')
       ON CONFLICT (email) 
       DO UPDATE SET role = EXCLUDED.role, password = EXCLUDED.password, name = EXCLUDED.name
       RETURNING *;`,
      [email, name, role, password]
    );

    console.log('SUPER_ADMIN_UPSERTED:', upsertRes.rows[0]);
  } catch (err: any) {
    console.error('ERROR:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
