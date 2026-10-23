# ☀️ ApnaSolar — Modern AI-Powered Solar EPC & Customer Management Platform

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-Express-green?style=for-the-badge&logo=node.js" alt="Node.js" />
  <img src="https://img.shields.io/badge/PostgreSQL-Ready-336791?style=for-the-badge&logo=postgresql" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Three.js-3D%20Roof%20Designer-black?style=for-the-badge&logo=three.js" alt="Three.js" />
  <img src="https://img.shields.io/badge/TailwindCSS-v3-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
</p>

---

## 📖 Overview

**ApnaSolar** is a unified, full-stack solar energy platform designed to power the end-to-end solar lifecycle for **Citizens / Homeowners**, **Solar Installers & EPC Contractors**, and **Field Engineers**.

The platform combines interactive 3D rooftop modeling, real-time IoT inverter telemetry, DISCOM net metering tracking, automated quotation generation with government subsidies (PM Surya Ghar), and an extensible **Solar AI** assistant ready for Google Gemini, OpenAI, or Claude.

---

## 🌟 Key Features

### 🏡 1. Customer Citizen Portal (`/portal`)
- **Real-Time Generation & Telemetry**: Dynamic live wattage, daily solar generation curves, household consumption, and grid export metrics.
- **Rooftop 3D Site Designer**: Interactive Three.js roof layout tool to position panels, visualize irradiance, and measure shadow profiles.
- **DISCOM Net Metering & Savings Calculator**: Tracks exported units, grid offsets, and lifetime monetary savings in ₹ INR.
- **Service & Maintenance Hub**: Book AMC washings, raise inverter diagnosis tickets, and monitor dispatch in real time.
- **Solar AI Assistant (`/portal/solar-ai`)**: Dedicated conversational assistant for rooftop generation, subsidy calculations, and panel cleaning advice.

### 💼 2. Business & EPC Operations Suite (`/business`)
- **Pipeline & Lead CRM (`/business/leads-customers`)**: Capture and prioritize residential and commercial rooftop inquiries.
- **Project Tracking & Milestones (`/business/projects`)**: Complete status lifecycle from *Site Survey* and *Shadow Analysis* to *DISCOM Net Metering* and *Grid Commissioning*.
- **Field Team & Crew GPS Dispatch (`/business/field-team`)**: Assign surveys and installation crew tickets to certified engineers.
- **Instant Quotation & BOM Engine (`/business/quotations`)**: Build detailed proposals including panel models, inverters, structure clamps, and balance-of-system items with PM Surya Ghar subsidy deductions.
- **Modern 3-Tier Subscription Plans**:
  - `1st Month Free Pass` (₹0/1st mo) — Zero commitment, full equipment access.
  - `Growth Pro` (₹999/mo) — DISCOM net metering, inverter telemetry & CRM.
  - `Enterprise EPC` (₹2,499/mo) — Full scale, unlimited seats & SLA guarantees.

### 🤖 3. Solar AI Gateway (`/api/solar-ai`)
- **Dual Gateway Architecture**: Next.js App Router API route + Express backend route.
- **LLM Ready**: Pre-architected request/response handlers with provider routing for **Google Gemini Pro / Flash**, **OpenAI GPT-4o**, and **Anthropic Claude**.
- **Context Injection**: Passes rooftop kW capacity, DISCOM provider, and project stage into prompt contexts.

---

## 🏗️ Architecture & Tech Stack

```
apnasolar-website/
├── frontend/                 # Next.js 15 App Router Frontend
│   ├── src/
│   │   ├── app/              # Routes: Public (/), Portal (/portal), Business (/business)
│   │   │   ├── api/solar-ai/ # Next.js Serverless Solar AI Gateway
│   │   │   ├── portal/       # Customer Portal (Dashboard, Solar AI, Monitoring)
│   │   │   ├── business/     # EPC Operations (CRM, Projects, BOM, Subscription)
│   │   │   └── book-survey/  # Instant Site Survey Booking Flow
│   │   ├── components/       # UI Library, Layouts, 3D Hero, Navigation Sidebars
│   │   └── lib/              # API utilities, state management, and formatters
│   └── .env.local            # Frontend environment configuration
│
└── backend/                  # Node.js + Express + TypeScript API Server
    ├── src/
    │   ├── routes/           # REST Endpoints (Auth, Portal, Business, Installer, AI)
    │   ├── services/         # Business logic layer (Leads, Projects, Quotations, BOM)
    │   ├── controllers/      # Route request/response controllers
    │   ├── middleware/       # JWT Auth, Validation, Role-Based Access Control
    │   ├── config/           # Database pool (PostgreSQL pg.Pool)
    │   └── app.ts            # Express application entry & route orchestration
    └── .env                  # Backend private credentials & DB URL
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **PostgreSQL**: v14+ (Local or Cloud Supabase / Neon)
- **npm** or **pnpm**

---

### 1. Backend Setup

```bash
cd backend
npm install

# Copy environment variables template
cp .env.example .env
```

Start the backend API server:
```bash
npm run dev
```
The API server will run on `http://localhost:5000` with health check at `http://localhost:5000/health`.

---

### 2. Frontend Setup

```bash
cd frontend
npm install

# Copy environment variables template
cp .env.example .env.local
```

Start the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📡 Registered API Routes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Server status & PostgreSQL connectivity check |
| `POST` | `/api/auth/register` | Register new user (Citizen, Installer, Business) |
| `POST` | `/api/auth/login-password` | Authenticate with email & password |
| `POST` | `/api/solar-ai/chat` | AI Gateway for generative chat (Gemini / OpenAI) |
| `GET` | `/api/solar-ai/providers` | Check configured LLM providers & status |
| `GET` | `/api/portal/projects` | Fetch customer projects & timeline stages |
| `GET` | `/api/portal/quotations` | Customer proposal listings & subsidy estimates |
| `GET` | `/api/portal/monitoring` | Real-time solar telemetry & generation logs |
| `GET` | `/api/business/leads` | EPC Lead pipeline and inquiry CRM |
| `GET` | `/api/business/projects` | EPC Project milestones & field dispatch |
| `GET` | `/api/business/quotations` | Quotations & BOM generation |
| `GET` | `/api/installer/jobs` | Assigned technician tasks and field tickets |

---

## 🛡️ Security & Privacy

- **Environment Secrets**: Real `.env` and `.env.local` files containing database credentials and API keys are strictly excluded via `.gitignore`.
- **JWT Protection**: Protected routes require Bearer token validation with configurable token expiry.
- **CORS Configured**: Cross-Origin requests restricted to authorized frontend domains.

---

## 📄 License

This project is licensed under the MIT License.
