# Personal Money and Expense Logging System

> **Course:** CPE 334 Software Engineering | Semester 1/2026  
> **Theme:** 7 — Personal Money and Expense Logging System  
> **Milestone:** Final Product Release Candidate (`v1.0.0` — Sprints 1–3 Complete)

A multi-user personal finance and expense logging web application built with TypeScript, Node.js, Express, Prisma ORM (PostgreSQL 16), and server-rendered HTML/JS. Tracks cash and bank accounts, credit card debts, loan receivables, borrowing, transfers, opening balance edits, transaction corrections with audit trail, search/filter, favorites & duplication, category spending breakdown, and monthly/loan reports using exact integer arithmetic (Thai satang) and strict ledger invariants.

---

## 1. Quick Start & Local Deployment (NFR-06)

### Option A: One-Command Local Deployment (Docker Compose — Recommended)
Runs PostgreSQL 16, applies Prisma migrations, seeds synthetic demo users/accounts, and starts the web application on **http://localhost:3000**:

```bash
docker compose up --build
```

- **App URL:** http://localhost:3000
- **Health / Readiness:** http://localhost:3000/api/health and http://localhost:3000/api/ready
- **Demo Accounts** (password from `SEED_PASSWORD` in `docker-compose.yml`, default `ChangeMeInLocalTesting123!`):
  - `demo.user1@example.test` (`USER`)
  - `demo.user2@example.test` (`USER`)
  - `demo.admin@example.test` (`ADMINISTRATOR`)

### Option B: Local Node.js + PostgreSQL (Development & Tests)
A fresh checkout can be installed, configured, migrated, seeded, and tested in **5 commands** (with PostgreSQL running via `docker compose up -d postgres` or a local PostgreSQL 16 instance):

```bash
npm ci
cp .env.example .env
npx prisma migrate deploy
npm run seed
npm test
```

### Environment Variables (NFR-12)
All configuration is externalized via `.env`. See `.env.example`:
- `PORT`: HTTP port for Express server (default `3000`).
- `NODE_ENV`: Execution environment (`development`, `test`, `production`).
- `DATABASE_URL`: PostgreSQL connection string (`postgresql://moneylogger:moneylogger_secret@localhost:5432/moneylogger?schema=public`).
- `SESSION_SECRET`: Secret used for signing session cookies.
- `SEED_PASSWORD`: Master password used by the synthetic seed runner (never committed).

---

## 2. Project Architecture

The backend follows a modular monolith structure with strict boundary encapsulation:
- **`src/app.ts`**: Express application factory mounting middleware, JSON parsers, signed cookie handlers, health checks, 404 handler, and central error envelope middleware.
- **`src/config/`**: Environment variable validation and parsing.
- **`src/db/`**: Prisma Client singleton connection manager.
- **`src/errors/`**: Custom `AppError` class encapsulating HTTP status codes and domain error codes.
- **`src/middleware/`**: Standardized error handling middleware formatting all responses into `{ error: { code, message, details? } }` (D-15, NFR-08).
- **`prisma/schema.prisma`**: Relational schema covering `User`, `Session`, `Account`, `Transaction`, and `AllocationLine`.

---

## 3. Running & Testing

- **Development server:** `npm run dev`
- **Build production bundle:** `npm run build`
- **Start production server:** `npm start`
- **Run test suite:** `npm test`
- **Run test coverage:** `npm run test:coverage`
- **Run NFR-11 performance benchmark (5,000 transactions):** `npm run benchmark`
