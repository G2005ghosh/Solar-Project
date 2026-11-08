import { col, escapeRegex, toPublic } from '../config/db';

const CRM_FILTER = {
  $or: [
    { role: 'Customer' },
    { role: null },
    { role: { $exists: false } },
    { lead_status: { $exists: true, $nin: [null] } },
  ],
};

export function looseUserFilter(cleanId: string) {
  const escaped = escapeRegex(cleanId);
  return {
    $or: [
      { _id: cleanId },
      { _id: { $regex: `^${escaped}`, $options: 'i' } },
      { email: { $regex: `^${escaped}$`, $options: 'i' } },
    ],
  };
}

function userIdFilter(cleanId: string) {
  const escaped = escapeRegex(cleanId);
  return {
    $or: [
      { user_id: cleanId },
      { user_id: { $regex: `^${escaped}`, $options: 'i' } },
    ],
  };
}

async function projectCounts() {
  const projects = await col('projects');
  const grouped = await projects
    .aggregate([{ $group: { _id: '$user_id', count: { $sum: 1 } } }])
    .toArray();
  return new Map(grouped.map((row) => [String(row._id), Number(row.count) || 0]));
}

function presentContact(doc: Record<string, any>, counts: Map<string, number>, includeTracking = true) {
  const user = toPublic(doc);
  const contact: Record<string, unknown> = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    city: user.city,
    state: user.state,
    pincode: user.pincode,
    created_at: user.created_at,
    role: user.role,
    status: user.status || 'Active',
    lead_status: user.lead_status || 'New inquiry',
    source: user.source || 'Direct Customer Registration',
    device: user.device,
    browser: user.browser,
    os: user.os,
    ip_address: user.ip_address,
    referrer_url: user.referrer_url,
    landing_page: user.landing_page,
    survey_slot: user.survey_slot,
    survey_date: user.survey_date,
    property_type: user.property_type,
    monthly_kwh: user.monthly_kwh,
    monthly_bill: user.monthly_bill,
    desired_kw: user.desired_kw,
    roof_type: user.roof_type,
    roof_area_sqft: user.roof_area_sqft,
    shading: user.shading,
    connection_type: user.connection_type,
    ownership: user.ownership,
    notes: user.notes,
    project_count: counts.get(String(user.id)) || 0,
  };
  if (includeTracking) {
    contact.updated_at = user.updated_at;
  }
  return contact;
}

export async function listCrmContacts(limit = 50) {
  const users = await col('users');
  const docs = await users.find(CRM_FILTER).toArray();
  const counts = await projectCounts();
  return docs
    .map((doc) => presentContact(doc, counts, true))
    .sort((a, b) => {
      const aTime = new Date(String(a.updated_at || a.created_at || 0)).getTime();
      const bTime = new Date(String(b.updated_at || b.created_at || 0)).getTime();
      return bTime - aTime;
    })
    .slice(0, limit);
}

export async function findLooseContact(cleanId: string) {
  const users = await col('users');
  const doc = await users.findOne(looseUserFilter(cleanId));
  if (!doc) return null;
  const counts = await projectCounts();
  const contact = presentContact(doc, counts, false);
  delete contact.project_count;
  delete contact.updated_at;
  return contact;
}

export async function findLooseUser(cleanId: string) {
  const users = await col('users');
  const doc = await users.findOne(looseUserFilter(cleanId));
  return toPublic(doc);
}

export async function deleteLooseUser(cleanId: string) {
  const projects = await col('projects');
  await projects.deleteMany(userIdFilter(cleanId));
  const users = await col('users');
  const existing = await users.findOne(looseUserFilter(cleanId));
  if (!existing) return null;
  await users.deleteOne({ _id: existing._id });
  const user = toPublic(existing);
  return { id: user.id, name: user.name, email: user.email };
}
