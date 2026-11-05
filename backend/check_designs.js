require('dotenv').config();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/Solar-Project';
const names = ['site_designs', 'designs', 'projects'];

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = process.env.MONGODB_DB ? client.db(process.env.MONGODB_DB) : client.db();
  for (const name of names) {
    const rows = await db.collection(name).find({}).limit(10).toArray();
    console.log(`\n${name} (${rows.length})`);
    console.log(rows);
  }
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
