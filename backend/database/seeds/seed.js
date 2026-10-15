require('dotenv').config();
const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL });

async function seed() {
  await c.connect();

  // 1. Projects
  await c.query(`
    INSERT INTO projects (id, title, address, status, phase, panels, total_amount, net_payable, subsidy, assigned_to)
    VALUES 
      ('PRJ-1042', 'Residential Rooftop 6.5 kWp', 'Plot 42, Green Valley Enclave, Sector 8', 'SURVEY_SCHEDULED', 'survey', 12, 345000, 267000, 78000, 'Rajesh Kumar (Lead Tech)'),
      ('PRJ-0982', 'Villa Net-Metering 10 kWp', 'Villa 14, Palm Grove, Sector 12', 'COMPLETED', 'commissioned', 20, 520000, 442000, 78000, 'Amit Sharma (Lead Tech)')
    ON CONFLICT (id) DO NOTHING;
  `);

  // 2. Quotations
  await c.query(`
    INSERT INTO quotations (id, title, project_id, system_size, panel_type, inverter_type, roof_type, panel_count, gross_price, subsidy, net_payable, advance_due, advance_paid, status, bom_summary)
    VALUES 
      ('QTN-2026-001', 'Residential Rooftop 6.5 kWp EPC Turnkey', 'PRJ-1042', '6.5 kWp', 'Mono PERC 540W', '6 kW Hybrid Inverter', 'RCC Concrete Flat', 12, 345000, 78000, 267000, 53400, false, 'SENT', '12x 540W Tier-1 Panels • 6 kW Inverter • Mounting Structures • Lightning Arrestor & Earthing Kit')
    ON CONFLICT (id) DO NOTHING;
  `);

  // 3. Billing Statements
  await c.query(`
    INSERT INTO billing_statements (id, billing_month, date_str, utility_billed, solar_saved, units_exported, units_imported, status, discom_ref)
    VALUES 
      ('INV-2026-09', 'September 2026', 'Sep 01, 2026', 0.00, 12450.00, 410.00, 245.00, '100% Offset', 'DSC-NET-90214'),
      ('INV-2026-08', 'August 2026', 'Aug 01, 2026', 0.00, 13120.00, 435.00, 260.00, '100% Offset', 'DSC-NET-88402'),
      ('INV-2026-07', 'July 2026', 'Jul 01, 2026', 840.00, 15600.00, 490.00, 520.00, 'Paid via Net-Meter', 'DSC-NET-76192'),
      ('INV-2026-06', 'June 2026', 'Jun 01, 2026', 0.00, 16200.00, 520.00, 310.00, '100% Offset', 'DSC-NET-65311')
    ON CONFLICT (id) DO NOTHING;
  `);

  // 4. Daily Generation
  await c.query(`
    DELETE FROM daily_generation;
    INSERT INTO daily_generation (day_label, date_str, kwh)
    VALUES 
      ('Mon', 'Oct 09', 22.4),
      ('Tue', 'Oct 10', 26.1),
      ('Wed', 'Oct 11', 28.5),
      ('Thu', 'Oct 12', 19.8),
      ('Fri', 'Oct 13', 24.2),
      ('Sat', 'Oct 14', 27.6),
      ('Sun', 'Oct 15', 24.5);
  `);

  // 5. System Documents
  await c.query(`
    INSERT INTO system_documents (id, title, category, size, date_str, doc_ref, issuer, verified, sha256, description, content_html)
    VALUES 
      ('DOC-01', 'Solar EPC Engineering & Installation Agreement', 'Contracts', '2.4 MB', 'Oct 02, 2026', 'SLX-EPC-2026-904', 'SolarX Energy Solutions Pvt Ltd', true, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'Legally signed turnkey EPC contract detailing scope of work, safety covenants, and payment schedule.', '<h2>TURNKEY SOLAR EPC & INSTALLATION CONTRACT</h2><p>Legally binding agreement detailing system scope and warranties.</p>'),
      ('DOC-02', '25-Year Tier-1 Mono Perc Linear Warranty Certificate', 'Warranties', '1.1 MB', 'Sep 29, 2026', 'WRN-TIER1-88421', 'SolarX Tier-1 Component Alliance', true, '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', 'Manufacturer warranty guaranteeing minimum 84.8% power performance retention at Year 25.', '<h2>25-YEAR PERFORMANCE WARRANTY CERTIFICATE</h2><p>Linear output degradation warranty.</p>'),
      ('DOC-03', 'DISCOM Net-Metering Sanction Letter & Feasibility NOC', 'Approvals', '890 KB', 'Sep 25, 2026', 'DISCOM-NOC-44910', 'State Electricity Distribution Board (DISCOM)', true, '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', 'Official DISCOM approval for bi-directional solar energy feed-in and grid interconnection.', '<h2>DISCOM NO OBJECTION CERTIFICATE</h2><p>Net-meter interconnection sanction.</p>'),
      ('DOC-04', 'Hybrid Inverter Commissioning Report & O&M Manual', 'Manuals', '4.8 MB', 'Sep 15, 2026', 'MAN-INV-HYB-991', 'SolarX Systems Engineering', true, '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a', 'Full wiring schematic, electrical circuit diagrams, inverter operating protocols, and error code guide.', '<h2>HYBRID INVERTER OPERATION & MAINTENANCE MANUAL</h2><p>Circuit diagram and error troubleshooting protocols.</p>')
    ON CONFLICT (id) DO NOTHING;
  `);

  console.log('PostgreSQL database seeded successfully with real baseline records!');
  await c.end();
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
