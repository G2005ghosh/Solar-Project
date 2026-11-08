import { Collection, Db, Document, Filter, MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const connectionString =
  process.env.MONGODB_URI ||
  process.env.DATABASE_URL ||
  'mongodb://127.0.0.1:27017/Solar-Project';

let client: MongoClient | null = null;
let database: Db | null = null;
let connecting: Promise<Db> | null = null;

export async function connectDb(): Promise<Db> {
  if (database) return database;
  if (!connecting) {
    connecting = (async () => {
      const mongo = new MongoClient(connectionString);
      await mongo.connect();
      client = mongo;
      database = process.env.MONGODB_DB ? mongo.db(process.env.MONGODB_DB) : mongo.db();
      await ensureIndexes(database);
      console.log(`Connected to MongoDB (${database.databaseName})`);
      return database;
    })().catch((err) => {
      connecting = null;
      client = null;
      database = null;
      throw err;
    });
  }
  return connecting;
}

export function getDb(): Db {
  if (!database) {
    throw new Error('MongoDB is not connected');
  }
  return database;
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.close();
  }
  client = null;
  database = null;
  connecting = null;
}

export async function col(name: string): Promise<Collection<any>> {
  const db = await connectDb();
  return db.collection(name);
}

export function toPublic(doc: Record<string, any> | null): any {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function routeParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return String(value[0] || '');
  return String(value || '');
}

export async function findById(name: string, id: string) {
  const collection = await col(name);
  const doc = await collection.findOne({ _id: id as any });
  return toPublic(doc);
}

export async function findMany(
  name: string,
  filter: Filter<Document> = {},
  options: { sort?: Record<string, 1 | -1>; limit?: number } = {}
) {
  const collection = await col(name);
  let cursor = collection.find(filter);
  if (options.sort) cursor = cursor.sort(options.sort);
  if (options.limit) cursor = cursor.limit(options.limit);
  const docs = await cursor.toArray();
  return docs.map((doc) => toPublic(doc));
}

export async function insertDoc(name: string, id: string, data: Record<string, unknown>) {
  const now = new Date();
  const doc = {
    ...data,
    _id: id,
    created_at: data.created_at ?? now,
    updated_at: data.updated_at ?? now,
  };
  const collection = await col(name);
  await collection.insertOne(doc as any);
  return toPublic(doc);
}

export async function updateById(name: string, id: string, fields: Record<string, unknown>) {
  const collection = await col(name);
  const result = await collection.updateOne(
    { _id: id as any },
    { $set: { ...fields, updated_at: new Date() } }
  );
  if (result.matchedCount === 0) return null;
  return findById(name, id);
}

export async function upsertById(name: string, id: string, fields: Record<string, unknown>) {
  const collection = await col(name);
  const now = new Date();
  await collection.updateOne(
    { _id: id as any },
    {
      $set: { ...fields, updated_at: now },
      $setOnInsert: { created_at: now },
    },
    { upsert: true }
  );
  return findById(name, id);
}

export async function deleteById(name: string, id: string) {
  const collection = await col(name);
  await collection.deleteOne({ _id: id as any });
}

async function ensureIndexes(db: Db) {
  const safe = async (label: string, task: () => Promise<unknown>) => {
    try {
      await task();
    } catch (err) {
      console.warn(`MongoDB index skipped (${label}):`, err);
    }
  };

  await safe('users.email', () =>
    db.collection('users').createIndex(
      { email: 1 },
      { unique: true, collation: { locale: 'en', strength: 2 } }
    )
  );
  await safe('projects.user_id', () => db.collection('projects').createIndex({ user_id: 1 }));
  await safe('projects.assigned_user_id', () => db.collection('projects').createIndex({ assigned_user_id: 1 }));
  await safe('assignments.technician_id', () => db.collection('assignments').createIndex({ technician_id: 1 }));
  await safe('assignments.project_id', () => db.collection('assignments').createIndex({ project_id: 1 }));
  await safe('projects.created_at', () => db.collection('projects').createIndex({ created_at: -1 }));
  await safe('quotations.created_at', () => db.collection('quotations').createIndex({ created_at: -1 }));
  await safe('quotations.project_id', () => db.collection('quotations').createIndex({ project_id: 1 }));
  await safe('service_tickets.created_at', () => db.collection('service_tickets').createIndex({ created_at: -1 }));
  await safe('site_designs.updated_at', () => db.collection('site_designs').createIndex({ updated_at: -1 }));
  await safe('notifications.created_at', () => db.collection('notifications').createIndex({ created_at: -1 }));
  await safe('daily_generation.project', () =>
    db.collection('daily_generation').createIndex({ project_id: 1, created_at: 1 })
  );
  await safe('inverter_telemetry.created_at', () =>
    db.collection('inverter_telemetry').createIndex({ created_at: -1 })
  );
  await safe('otp_challenges.expires_at', () =>
    db.collection('otp_challenges').createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 })
  );
  await safe('password_reset_tokens.expires_at', () =>
    db.collection('password_reset_tokens').createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 })
  );
}
