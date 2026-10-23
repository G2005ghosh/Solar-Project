-- ApnaSolar Database Master Schema
-- PostgreSQL Direct Connection Schema for Solar-Project

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users & Auth Profiles
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  role VARCHAR(50) DEFAULT 'customer', -- 'customer', 'admin', 'surveyor', 'installer'
  consumer_id VARCHAR(50) DEFAULT 'CX-' || floor(10000 + random() * 90000)::text,
  discom_account VARCHAR(50) DEFAULT '102938475',
  address TEXT,
  city VARCHAR(100) DEFAULT 'New Delhi',
  state VARCHAR(100) DEFAULT 'Delhi',
  pincode VARCHAR(20) DEFAULT '110001',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Projects & Sites
CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(50) PRIMARY KEY, -- e.g. PRJ-1042
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'draft',
  phase VARCHAR(50) DEFAULT 'design',
  system_capacity_kw NUMERIC(5,2) DEFAULT 6.5,
  panels INTEGER DEFAULT 12,
  panel_type VARCHAR(100) DEFAULT '540W Mono PERC',
  inverter_type VARCHAR(100) DEFAULT '6 kW Hybrid Inverter',
  roof_type VARCHAR(100) DEFAULT 'RCC Flat Roof',
  total_amount NUMERIC(12,2) DEFAULT 345000,
  net_payable NUMERIC(12,2) DEFAULT 267000,
  subsidy NUMERIC(12,2) DEFAULT 78000,
  assigned_to VARCHAR(255) DEFAULT 'Rajesh Kumar (Lead Tech)',
  submitted_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  design_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Quotations & BOM
CREATE TABLE IF NOT EXISTS quotations (
  id VARCHAR(50) PRIMARY KEY, -- e.g. QTN-2026-001
  project_id VARCHAR(50) REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  system_size VARCHAR(50) DEFAULT '6.5 kWp',
  panel_type VARCHAR(100) DEFAULT 'Mono PERC 540W',
  inverter_type VARCHAR(100) DEFAULT '6 kW Hybrid',
  roof_type VARCHAR(100) DEFAULT 'RCC Concrete Flat',
  panel_count INTEGER DEFAULT 12,
  gross_price NUMERIC(12,2) DEFAULT 345000,
  subsidy NUMERIC(12,2) DEFAULT 78000,
  net_payable NUMERIC(12,2) DEFAULT 267000,
  advance_due NUMERIC(12,2) DEFAULT 53400,
  advance_paid BOOLEAN DEFAULT FALSE,
  status VARCHAR(50) DEFAULT 'SENT', -- 'SENT', 'ACCEPTED', 'ADVANCE_PAID'
  bom_summary TEXT,
  warranty TEXT DEFAULT '25-Year Linear Performance Warranty & Comprehensive EPC Guarantee',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Invoices & Billing Statements
CREATE TABLE IF NOT EXISTS billing_statements (
  id VARCHAR(50) PRIMARY KEY, -- e.g. INV-2026-09
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  project_id VARCHAR(50) REFERENCES projects(id) ON DELETE SET NULL,
  billing_month VARCHAR(50) NOT NULL,
  date_str VARCHAR(50) NOT NULL,
  utility_billed NUMERIC(10,2) DEFAULT 0.00,
  solar_saved NUMERIC(10,2) DEFAULT 12450.00,
  units_exported NUMERIC(10,2) DEFAULT 410.00,
  units_imported NUMERIC(10,2) DEFAULT 245.00,
  status VARCHAR(50) DEFAULT '100% Offset',
  discom_ref VARCHAR(50) DEFAULT 'DSC-NET-90214',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Daily Generation Logs
CREATE TABLE IF NOT EXISTS daily_generation (
  id SERIAL PRIMARY KEY,
  project_id VARCHAR(50) REFERENCES projects(id) ON DELETE CASCADE,
  day_label VARCHAR(10) NOT NULL, -- Mon, Tue, etc.
  date_str VARCHAR(50) NOT NULL,
  kwh NUMERIC(6,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Inverter Telemetry
CREATE TABLE IF NOT EXISTS inverter_telemetry (
  id SERIAL PRIMARY KEY,
  project_id VARCHAR(50) REFERENCES projects(id) ON DELETE CASCADE,
  is_hardware_connected BOOLEAN DEFAULT FALSE,
  inverter_serial VARCHAR(100),
  inverter_model VARCHAR(150),
  instant_output_kw NUMERIC(5,2) DEFAULT 0.0,
  max_capacity_kw NUMERIC(5,2) DEFAULT 5.0,
  home_load_kw NUMERIC(5,2) DEFAULT 0.0,
  export_kw NUMERIC(5,2) DEFAULT 0.0,
  array_voltage_v NUMERIC(6,2) DEFAULT 0.0,
  grid_frequency_hz NUMERIC(5,2) DEFAULT 0.0,
  internal_temp_c NUMERIC(5,2) DEFAULT 0.0,
  wifi_signal_dbm INTEGER DEFAULT 0,
  total_optimizers INTEGER DEFAULT 12,
  active_optimizers INTEGER DEFAULT 0,
  last_sync_time VARCHAR(50) DEFAULT 'Offline',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Verified System Documents Vault
CREATE TABLE IF NOT EXISTS system_documents (
  id VARCHAR(50) PRIMARY KEY, -- e.g. DOC-01
  project_id VARCHAR(50) REFERENCES projects(id) ON DELETE SET NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL, -- 'Contracts', 'Warranties', 'Approvals', 'Manuals'
  size VARCHAR(20) DEFAULT '1.8 MB',
  date_str VARCHAR(50) NOT NULL,
  doc_ref VARCHAR(100),
  issuer VARCHAR(255),
  verified BOOLEAN DEFAULT TRUE,
  sha256 VARCHAR(100),
  description TEXT,
  content_html TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Service Requests & Support Tickets
CREATE TABLE IF NOT EXISTS service_tickets (
  id VARCHAR(50) PRIMARY KEY, -- e.g. TKT-1049
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  project_id VARCHAR(50) REFERENCES projects(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  priority VARCHAR(50) DEFAULT 'Medium',
  status VARCHAR(50) DEFAULT 'Under Review',
  description TEXT NOT NULL,
  phone VARCHAR(50),
  preferred_slot VARCHAR(50) DEFAULT 'Morning (9 AM - 1 PM)',
  date_str VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Commercial Quote Templates
CREATE TABLE IF NOT EXISTS quote_templates (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) DEFAULT 'Residential',
  base_rate_per_watt NUMERIC(6,2) NOT NULL,
  margin_percent NUMERIC(5,2) NOT NULL,
  subsidy_eligible BOOLEAN DEFAULT TRUE,
  description TEXT,
  items JSONB,
  warranty_terms TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
