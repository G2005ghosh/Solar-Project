const { Pool } = require('pg');
const pool = new Pool({ connectionString: 'postgresql://postgres:Sou@2005ghosh@localhost:5432/Solar-Project' });

async function migrate() {
  await pool.query(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS lead_status VARCHAR(50) DEFAULT 'Qualified';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS source VARCHAR(100) DEFAULT 'Website Survey Form';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS device VARCHAR(100);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS browser VARCHAR(100);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS os VARCHAR(100);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS ip_address VARCHAR(100);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS referrer_url TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS landing_page TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS survey_slot VARCHAR(100);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS survey_date VARCHAR(50);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS property_type VARCHAR(50);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS notes TEXT;
  `);
  console.log('Columns successfully added to users table');
  pool.end();
}

migrate().catch(e => {
  console.error(e);
  pool.end();
});
