require('dotenv').config();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/Solar-Project';

async function upsert(collection, id, fields) {
  const now = new Date();
  await collection.updateOne(
    { _id: id },
    { $set: { ...fields, updated_at: now }, $setOnInsert: { created_at: now } },
    { upsert: true }
  );
}

async function seed() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = process.env.MONGODB_DB ? client.db(process.env.MONGODB_DB) : client.db();

  await upsert(db.collection('projects'), 'PRJ-1042', {
    title: 'Residential Rooftop 6.5 kWp',
    address: 'Plot 42, Green Valley Enclave, Sector 8',
    status: 'SURVEY_SCHEDULED',
    phase: 'survey',
    panels: 12,
    system_capacity_kw: 6.5,
    total_amount: 345000,
    net_payable: 267000,
    subsidy: 78000,
    assigned_to: 'Rajesh Kumar (Lead Tech)',
  });
  await upsert(db.collection('projects'), 'PRJ-0982', {
    title: 'Villa Net-Metering 10 kWp',
    address: 'Villa 14, Palm Grove, Sector 12',
    status: 'COMPLETED',
    phase: 'commissioned',
    panels: 20,
    system_capacity_kw: 10,
    total_amount: 520000,
    net_payable: 442000,
    subsidy: 78000,
    assigned_to: 'Amit Sharma (Lead Tech)',
  });

  await upsert(db.collection('quotations'), 'QTN-2026-001', {
    title: 'Residential Rooftop 6.5 kWp EPC Turnkey',
    project_id: 'PRJ-1042',
    system_size: '6.5 kWp',
    panel_type: 'Mono PERC 540W',
    inverter_type: '6 kW Hybrid Inverter',
    roof_type: 'RCC Concrete Flat',
    panel_count: 12,
    gross_price: 345000,
    subsidy: 78000,
    net_payable: 267000,
    advance_due: 53400,
    advance_paid: false,
    status: 'SENT',
    bom_summary: '12x 540W Tier-1 Panels • 6 kW Inverter • Mounting Structures • Lightning Arrestor & Earthing Kit',
  });

  const statements = [
    ['INV-2026-09', 'September 2026', 'Sep 01, 2026', 0.0, 12450.0, 410.0, 245.0, '100% Offset', 'DSC-NET-90214'],
    ['INV-2026-08', 'August 2026', 'Aug 01, 2026', 0.0, 13120.0, 435.0, 260.0, '100% Offset', 'DSC-NET-88402'],
    ['INV-2026-07', 'July 2026', 'Jul 01, 2026', 840.0, 15600.0, 490.0, 520.0, 'Paid via Net-Meter', 'DSC-NET-76192'],
    ['INV-2026-06', 'June 2026', 'Jun 01, 2026', 0.0, 16200.0, 520.0, 310.0, '100% Offset', 'DSC-NET-65311'],
  ];
  for (const row of statements) {
    await upsert(db.collection('billing_statements'), row[0], {
      billing_month: row[1],
      date_str: row[2],
      utility_billed: row[3],
      solar_saved: row[4],
      units_exported: row[5],
      units_imported: row[6],
      status: row[7],
      discom_ref: row[8],
    });
  }

  const documents = [
    ['DOC-01', 'Solar EPC Engineering & Installation Agreement', 'Contracts', '2.4 MB', 'Oct 02, 2026', 'SLX-EPC-2026-904', 'ApnaSolar Energy Solutions Pvt Ltd', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'Legally signed turnkey EPC contract detailing scope of work, safety covenants, and payment schedule.', '<h2>TURNKEY SOLAR EPC & INSTALLATION CONTRACT</h2><p>Legally binding agreement detailing system scope and warranties.</p>'],
    ['DOC-02', '25-Year Tier-1 Mono Perc Linear Warranty Certificate', 'Warranties', '1.1 MB', 'Sep 29, 2026', 'WRN-TIER1-88421', 'ApnaSolar Tier-1 Component Alliance', '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', 'Manufacturer warranty guaranteeing minimum 84.8% power performance retention at Year 25.', '<h2>25-YEAR PERFORMANCE WARRANTY CERTIFICATE</h2><p>Linear output degradation warranty.</p>'],
    ['DOC-03', 'DISCOM Net-Metering Sanction Letter & Feasibility NOC', 'Approvals', '890 KB', 'Sep 25, 2026', 'DISCOM-NOC-44910', 'State Electricity Distribution Board (DISCOM)', '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', 'Official DISCOM approval for bi-directional solar energy feed-in and grid interconnection.', '<h2>DISCOM NO OBJECTION CERTIFICATE</h2><p>Net-meter interconnection sanction.</p>'],
    ['DOC-04', 'Hybrid Inverter Commissioning Report & O&M Manual', 'Manuals', '4.8 MB', 'Sep 15, 2026', 'MAN-INV-HYB-991', 'ApnaSolar Systems Engineering', '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a', 'Full wiring schematic, electrical circuit diagrams, inverter operating protocols, and error code guide.', '<h2>HYBRID INVERTER OPERATION & MAINTENANCE MANUAL</h2><p>Circuit diagram and error troubleshooting protocols.</p>'],
  ];
  for (const row of documents) {
    await upsert(db.collection('system_documents'), row[0], {
      title: row[1],
      category: row[2],
      size: row[3],
      date_str: row[4],
      doc_ref: row[5],
      issuer: row[6],
      verified: true,
      sha256: row[7],
      description: row[8],
      content_html: row[9],
    });
  }

  console.log(`MongoDB database "${db.databaseName}" seeded with baseline records.`);
  await client.close();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
