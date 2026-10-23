const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:Sou@2005ghosh@localhost:5432/Solar-Project'
});

async function main() {
  try {
    const cols = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users'");
    console.log('Users columns:', cols.rows.map(c => c.column_name + ' (' + c.data_type + ')'));

    const users = await pool.query("SELECT id, name, email, role, phone, address, created_at FROM users");
    console.log('\nUsers rows:');
    users.rows.forEach(u => console.log(JSON.stringify(u)));

    const tables = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
    console.log('\nTables:', tables.rows.map(t => t.table_name));
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await pool.end();
  }
}

main();
