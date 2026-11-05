require('dotenv').config();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/Solar-Project';

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = process.env.MONGODB_DB ? client.db(process.env.MONGODB_DB) : client.db();
  const collections = (await db.listCollections().toArray()).map((item) => item.name);
  console.log('COLLECTIONS:', collections);
  const users = await db.collection('users').find({}, { projection: { password: 0 } }).toArray();
  console.log('USERS:', users.map((user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    created_at: user.created_at,
  })));
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
