require('dotenv').config();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/Solar-Project';

async function migrate() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = process.env.MONGODB_DB ? client.db(process.env.MONGODB_DB) : client.db();
  const result = await db.collection('users').updateMany(
    { lead_status: { $exists: false } },
    { $set: { lead_status: 'Qualified', source: 'Website Survey Form' } }
  );
  console.log(`MongoDB users updated: ${result.modifiedCount}`);
  await client.close();
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
