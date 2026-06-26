# Garage

A personal vehicle management app. Store documents, track renewal dates, log maintenance, and see spend over time — all in one place.

Inspired by CRED Garage. Built as a portfolio project.

---

## Features

- **Document vault** — upload RC, insurance, PUC, driving license; Claude AI extracts expiry dates and document numbers automatically
- **Renewal reminders** — email alerts at 30/15/3 days before expiry
- **Maintenance log** — date, odometer, service type, cost, optional receipt
- **Expense tracking** — fuel, tolls, parking, fines with a monthly spend dashboard
- **Multi-vehicle** — manage multiple cars/bikes under one account

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind |
| Backend | NestJS (REST API) |
| Database | PostgreSQL + Prisma |
| Queue | Redis + BullMQ |
| Object storage | Cloudflare R2 (S3-compatible) |
| AI/OCR | Claude API (document field extraction) |
| Email | Resend |

## Local setup

**Prerequisites:** Node.js 20+, pnpm 11+, Docker

**1. Clone and install**

```bash
git clone https://github.com/your-username/garage.git
cd garage
pnpm install
```

**2. Start infrastructure**

```bash
docker-compose up -d
```

This starts PostgreSQL on port 5433 and Redis on 6379.

**3. Configure environment**

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp packages/db/.env.example packages/db/.env
```

Fill in your API keys in `apps/api/.env`:
- `ANTHROPIC_API_KEY` — [console.anthropic.com](https://console.anthropic.com)
- `S3_*` — Cloudflare R2 bucket credentials
- `RESEND_API_KEY` — [resend.com](https://resend.com)
- `JWT_SECRET` — any random string

**4. Run migrations**

```bash
cd packages/db
pnpm prisma migrate dev
```

**5. Start the apps**

```bash
# From repo root — starts both web and api
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:3001

## Architecture

```
Next.js (frontend)
      |
      v
NestJS API  <----> PostgreSQL (Prisma)
      |
      |---> Cloudflare R2 (document storage)
      |---> Claude API (document field extraction, async via BullMQ)
      |---> Vehicle lookup API (optional, on vehicle add)
      |---> Resend (reminder emails)
      |
      v
Redis + BullMQ (daily reminder check, OCR job queue)
```

## Project structure

```
apps/
  web/        — Next.js frontend
  api/        — NestJS backend
packages/
  db/         — Shared Prisma schema and migrations
docker-compose.yml
```

## Design

See [`garage-design-language.md`](./garage-design-language.md) for the visual system — colors, typography, and component conventions.

See [`garage-trd.md`](./garage-trd.md) for the full technical requirements document.
