# Technical Requirements Document: Garage
**Personal Vehicle Management Platform**

| | |
|---|---|
| Status | Draft v1 |
| Owner | Ishan Bagchi |
| Last updated | June 20, 2026 |

---

## 1. Overview

A personal vehicle management app, inspired by CRED Garage, that lets a car/bike owner store their vehicle documents, track renewal dates, log maintenance, and see spend over time. Built as a solo portfolio project.

## 2. Problem Statement

Vehicle owners deal with scattered information: physical/PDF copies of license, RC, insurance, PUC; no central reminder system for renewals; no easy way to track what they've spent on fuel, service, and insurance over a year. This app centralizes that.

## 3. Goals (v1)

- Let a user add one or more vehicles and store key documents against each
- Auto-extract key fields (expiry dates, document numbers) from uploaded documents using AI, removing manual data entry
- Send renewal reminders before documents expire
- Let users log maintenance/service entries and fuel/expense entries
- Show a simple spend dashboard per vehicle

## 4. Non-Goals (v1)

Explicitly out of scope for the first version:

- **No DigiLocker or Vahan/Parivahan API integration.** These require registering as an authorized Requestor entity (a registered business with formal onboarding), not available to an individual hobby project. See §9.
- No challan tracking (requires scraping or paid third-party APIs with per-call costs)
- No insurance marketplace / policy purchase flow
- No used-vehicle selling flow
- No multi-user/family sharing (single owner per account in v1)
- No native mobile app — responsive web only

## 5. Users

Single persona: an individual vehicle owner (1–3 vehicles typical) who wants a lightweight way to track documents, renewals, and spend without manual spreadsheets.

## 6. Functional Requirements

### 6.1 Auth
- Email/password or Google OAuth sign-in
- Single user owns multiple vehicles

### 6.2 Vehicle Profile
- Add vehicle manually: registration number, make, model, year, fuel type
- Optional: auto-fill make/model/year via a paid vehicle-lookup API (Surepass/IDfy/Cashfree Verification, ~₹2–5/call) when user enters just the registration number
- Edit/delete vehicle
- Vehicle list/dashboard view

### 6.3 Document Vault
- Upload document (PDF/image) per vehicle, tagged by type: Driving License, RC, Insurance Policy, PUC Certificate
- On upload, send to Claude API for field extraction (document number, issue date, expiry date, issuing authority)
- Display extracted fields to user for confirmation/edit before saving (don't trust OCR blindly — always show a confirm step)
- Store original file in object storage, store extracted metadata in DB
- View/download/replace document

### 6.4 Reminders
- Background job checks document expiry dates daily
- Sends email notification at 30/15/3 days before expiry (configurable later)
- Reminder dashboard showing all upcoming expirations across vehicles, sorted by urgency

### 6.5 Maintenance Log
- Add entry: date, odometer reading, service type (general/oil change/tyre/major repair), cost, notes, optional receipt upload
- Timeline view per vehicle
- Edit/delete entries

### 6.6 Expense & Spend Dashboard
- Log fuel fill-ups: date, liters/units, cost, odometer
- Log other expenses: tolls, parking, fines (manual entry only, no challan API)
- Dashboard: monthly spend by category (fuel/maintenance/insurance/other), per vehicle and aggregated across vehicles
- Simple charts: spend trend over time, cost-per-km calculated from odometer + fuel data

## 7. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Performance | Dashboard loads under 2s for up to 10 vehicles, 500 documents |
| Security | Documents are sensitive PII (license, RC, insurance) — encrypt at rest, signed/expiring URLs for access, no public bucket access |
| Availability | Best-effort for a portfolio project — no formal SLA, but background jobs should retry on failure |
| Cost | Keep infra cost near-zero at low usage — pick services with generous free tiers (see §8) |
| Privacy | No data sharing with third parties beyond the OCR (Claude API) and optional vehicle-lookup API calls, both of which should be disclosed to the user |

## 8. Tech Stack

Reusing your existing stack rather than introducing new tools:

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind
- **Backend:** NestJS (REST API)
- **Database:** PostgreSQL + Prisma ORM
- **Queue/Jobs:** Redis + BullMQ for the daily reminder check and async OCR processing
- **Object storage:** Cloudflare R2 or S3-compatible storage for documents
- **AI/OCR:** Claude API (vision input — send document image/PDF, get structured JSON back)
- **Email:** Resend or similar transactional email provider for reminders
- **Hosting:** Vercel (frontend), Railway/Render (backend + Postgres + Redis) for an indie-friendly free/low-cost tier

## 9. Third-Party Integration Constraints

| Integration | Status | Notes |
|---|---|---|
| DigiLocker (document auto-fetch) | **Not available v1** | Requires registering as a Requestor on the DigiLocker platform, which expects a registered organization, not an individual. Revisit if/when this becomes a registered business. |
| Vahan/Parivahan (RC lookup) | **Not available v1** | Gated to insurers/banks/regulated entities via direct MoUs with the transport ministry. |
| Vehicle lookup by reg. number | **Optional, paid** | Surepass/IDfy/Cashfree Verification APIs (~₹2–5/call) can auto-fill make/model/year. Treat as an enhancement, not a dependency — manual entry always works as fallback. |
| Document field extraction | **Claude API** | Used instead of OCR-only tools since it can return structured JSON directly (expiry date, doc number) rather than raw text needing regex parsing. |

## 10. Data Model

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  vehicles  Vehicle[]
  createdAt DateTime @default(now())
}

model Vehicle {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  regNumber     String
  make          String?
  model         String?
  year          Int?
  fuelType      String?
  documents     Document[]
  maintenance   MaintenanceLog[]
  expenses      ExpenseEntry[]
  createdAt     DateTime  @default(now())
}

model Document {
  id           String    @id @default(cuid())
  vehicleId    String
  vehicle      Vehicle   @relation(fields: [vehicleId], references: [id])
  type         DocType   // LICENSE, RC, INSURANCE, PUC
  fileUrl      String
  docNumber    String?
  issueDate    DateTime?
  expiryDate   DateTime?
  uploadedAt   DateTime  @default(now())
}

enum DocType {
  LICENSE
  RC
  INSURANCE
  PUC
}

model MaintenanceLog {
  id         String   @id @default(cuid())
  vehicleId  String
  vehicle    Vehicle  @relation(fields: [vehicleId], references: [id])
  date       DateTime
  odometer   Int
  type       String
  cost       Decimal
  notes      String?
  receiptUrl String?
}

model ExpenseEntry {
  id        String   @id @default(cuid())
  vehicleId String
  vehicle   Vehicle  @relation(fields: [vehicleId], references: [id])
  date      DateTime
  category  String   // FUEL, TOLL, PARKING, FINE, OTHER
  amount    Decimal
  odometer  Int?
  notes     String?
}
```

## 11. API Design (high level)

```
POST   /auth/login
POST   /auth/signup

GET    /vehicles
POST   /vehicles
GET    /vehicles/:id
PATCH  /vehicles/:id
DELETE /vehicles/:id

POST   /vehicles/:id/documents          -- upload, triggers async OCR job
GET    /vehicles/:id/documents
PATCH  /documents/:id                   -- confirm/edit extracted fields
DELETE /documents/:id

POST   /vehicles/:id/maintenance
GET    /vehicles/:id/maintenance

POST   /vehicles/:id/expenses
GET    /vehicles/:id/expenses

GET    /dashboard/reminders             -- upcoming expirations across vehicles
GET    /dashboard/spend?vehicleId=&range=
```

## 12. System Architecture (high level)

```
Next.js (frontend)
      |
      v
NestJS API  <----> PostgreSQL (Prisma)
      |
      |---> R2/S3 (document storage)
      |---> Claude API (document field extraction, async via BullMQ job)
      |---> Vehicle lookup API (optional, on vehicle add)
      |---> Resend (reminder emails)
      |
      v
Redis + BullMQ (daily reminder check, OCR job queue)
```

## 13. Phasing

**Phase 1 (MVP):** Auth, vehicle CRUD, document upload + Claude extraction + confirm step, reminder emails, maintenance log.

**Phase 2:** Expense tracking + spend dashboard with charts.

**Phase 3 (stretch):** Vehicle lookup API integration, multi-vehicle comparison view, export reports as PDF.

**Future (post-traction only):** Register a business entity and pursue DigiLocker Requestor status for true auto-fetch of documents.

## 14. Open Questions

- Single email reminder cadence (30/15/3 days) acceptable for v1, or should this be user-configurable from day one?
- Should receipts/documents be deletable permanently, or soft-deleted for a recovery window?
- Confirm Cloudflare R2 vs S3 based on actual egress cost once usage patterns are known
