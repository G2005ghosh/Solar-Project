const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:Sou@2005ghosh@localhost:5432/Solar-Project'
});

async function main() {
  try {
    for (const table of ['site_designs', 'projects', 'quotations']) {
      const res = await pool.query(`SELECT * FROM ${table} LIMIT 10`);
      console.log(`\nTable ${table} (${res.rows.length} rows):`);
      res.rows.forEach(r => console.log(JSON.stringify(r)));
    }
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

main();
