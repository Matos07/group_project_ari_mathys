# CPE 334 Project Deliverable 2 — Sprint 2 Completion and Sprint 3 Progress

**Course:** CPE 334 Software Engineering | Semester 1/2026  
**Theme:** 7 — Personal Money and Expense Logging System (**MoneyLogger**)  
**Team:** Ari CLEMENT--KOKKONEN (`69540460006`, `@ciiraak`) & Mathys PORTERAT (`69650460017`, `@Matos07`)  
**Repository:** https://github.com/Matos07/group_project_ari_mathys  
**Immutable Submitted Tag / Commit:** `v0.2.0-sprint2` (`7ccf91d457c5775bd6c4bf2b24bfcb9e76080639` on `main`)  
**Deployed Application URL & Version:**  
- **GCP Cloud Run (Sprint 1/Lab 5–6):** https://sc3de6abc-4d7hbszvwq-as.a.run.app (Revision `sc3de6abc-00006-c8g`; note: GCP Cloud SQL on course project `cpe-se-course-2026` `#670075229477` is currently suspended/disconnected after a course billing interruption — see Part E)  
- **Local Reproducible Container Deployment:** `http://localhost:3000` (`docker compose up --build` on `v0.2.0-sprint2` / `7ccf91d`)

---

## Contents & Navigation Table

| Rubric Part | Section Title | Key IDs Covered |
|---|---|---|
| **Part A** | Sprint 1 Continuity & Change Status (5 pts) | `v0.1.0-sprint1`, `v0.1.1-sprint1-fix`, `CONT-S1-01`, `L5-CHG-01`, `L5-DEF-01`, `#73`–`#76`, `D-26`–`D-27` |
| **Part B** | Sprint 2 Contracts, Completion & Verification Evidence (25 pts) | `F-08`–`F-12`, `SR-01`, `NFR-13`, PRs `#99`–`#105`, TDD Red/Green, 2 Test Excerpts, 2 Issue/PR Chains |
| **Part C** | Sprint 3 Contracts, Working Progress & 13 Dec Plan (15 pts) | `F-13`–`F-17`, `HR-01`, `F-14` (`PR #106`), Remaining-Work Table |
| **Part D** | Updated SRS, Feature Inventory, System SDS & Traceability (10 pts) | `FR-01`–`FR-28`, `BR-01`–`BR-21`, `NFR-01`–`NFR-13`, Coverage Gaps |
| **Part E** | Integrated Release Candidate, Deployment, Setup & Checklist (15 pts) | CI Run `48485101254` (`22/22` files, `144/144` tests), Docker/GCP Status, Reproduction & Checklist |

---

## Part A — Sprint 1 Continuity and Change Status (5 Points)

### A.1 Accepted Sprint 1 Baseline & Continuity Verification
- **Initial Sprint 1 + Lab 5 Release:** `v0.1.0-sprint1` (`5398affee8fdbd47302f97ea2fbed41198aaf1dd` on `main`, PR `#47`).
- **Corrected Sprint 1 Release (Post-Lab 6 UAT):** `v0.1.1-sprint1-fix` (`ab578532cfece93d56f710c6548a1349ed5975b4` on `main`, PR `#83`).
- **Continuity Verification on Sprint 2 Candidate (`7ccf91d`):** Automated test `CONT-S1-01` in `tests/regression/sprint1_continuity.test.ts` executes the complete SRS 4.4 worked example (opening balance 50,000 THB on Main Bank Account → salary receipt 30,000 THB → Credit Card charge 1,200 THB across Dining 800 + Groceries 400 → partial card repayment 700 THB from Bank → verifies Bank = 79,300 THB, Card debt = 500 THB, Income = 30,000 THB, Expense = 1,200 THB) plus core rejections (`BR-01`, `BR-07`, `BR-08`, `BR-10`, `BR-16`). **Result:** Passed (`1184ms` in CI run `48485101254`).

### A.2 Change & Defect Register (Labs 5–7 Findings)

| ID | Source | Affected Req / Feature | Accepted Decision | Status | Fix / Change Release | Re-test Outcome |
|---|---|---|---|---|---|---|
| **L5-CHG-01** | Lab 5 (Cloud Deploy) | `SR-02`, `NFR-07`, `NFR-12` | Migrate Prisma datasource from SQLite to PostgreSQL 16 for Cloud SQL persistence | **Resolved** | `v0.1.0-sprint1` (`5398aff`, PR `#47`) | Passed in CI & Cloud Run health/persistence check |
| **L5-DEF-01** | Lab 5 (Cloud Deploy) | `F-01`, `SR-02` | Fix Cloud Run startup seed, `SESSION_SECRET` binding, and `moneylogger-migrate` command | **Resolved** | `v0.1.0-sprint1` (`5398aff`, PRs `#38`, `#41`, `#43`, `#46`) | Passed post-deploy smoke test (`sc3de6abc-00006-c8g`) |
| **#73 (`UAT-DEF-01`)** | Lab 6 (Team 1 UAT) | `BR-09`, `F-04`–`F-07` | Strict `YYYY-MM-DD` calendar-date validator rejecting `2026-02-30` (`400 INVALID_DATE`) | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`, PR `#78`) | `def73_invalid_calendar_date.test.ts` (5/5 PASS) + Partner Gate G4 Accepted |
| **#74 (`UAT-DEF-02`)** | Lab 6 (Team 1 UAT) | `F-05`, `F-06`, `D-15`, `NFR-08` | Guard `allocations` against `null`/non-object entries (`400 INVALID_INPUT` instead of `500`) | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`, PR `#80`) | `receipt.test.ts` & `payment.test.ts` PASS + Partner Gate G4 Accepted |
| **#75 (`UAT-DEF-03`)** | Lab 6 (Team 1 UAT) | `NFR-10`, `F-07` (`FR-22`) | Surface `400 INVALID_DATE_RANGE` error message in `fetchSummary()` UI | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`, PR `#79`) | `def75_summary_date_range_error.test.ts` (2/2 PASS) + Partner Gate G4 Accepted |
| **#76 (`UAT-DEF-04`)** | Lab 6 (Team 1 UAT) | `BR-09`, `F-04` | Enforce `date <= today` and `dateInput.max = today` on opening balance | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`, PR `#81`) | `openingBalance.test.ts` PASS + Partner Gate G4 Accepted |
| **Lab 7** | Lab 7 (Rule Change) | — | No separate Lab 7 rule change required beyond Sprint 2 `F-12` (`BR-19`) | **N/A** | — | — |

### A.3 Approved Baseline Revisions
- **`D-26` (PostgreSQL 16):** Migrated from SQLite to PostgreSQL 16 for Cloud SQL persistence (`NFR-07`) and `SELECT ... FOR UPDATE` row-level concurrency locking (`NFR-13`).
- **`D-27` (Void/Replace Audit Linkage):** Added nullable `voidedAt` and unique `replacedById` self-relation on `Transaction` (`migration 20261204214000_transaction_corrections`) for `F-12` (`BR-19`) without mutating or deleting historical rows.

---

## Part B — Sprint 2 Contracts, Working Increment & Verification (25 Points)

### B.1 Pre-Implementation Sprint 2 Contracts (`#87` / PR `#99` merged before code)
All Sprint 2 contracts were committed in `docs/sprints/sprint-2/` (`6fbad4d`) before any Sprint 2 implementation:

1. **F-08 Account Management (`FR-09`, `FR-10`, `BR-13`, `BR-14`):**
   - *Design & Layers:* No Prisma schema change (`Account` already has `type`, `subtype`, `name`, `isActive`). API: `POST /api/accounts`, `PATCH /api/accounts/:id`. UI: "New Account" modal and per-account Rename/Archive actions.
   - *Validation & Permissions:* `USER` role only (`401`/`403`); foreign `404`; case-insensitive unique name (`409 DUPLICATE_ACCOUNT_NAME`); fixed type/subtype (`422 ACCOUNT_TYPE_IMMUTABLE`); archived accounts rejected in new transactions (`422 ACCOUNT_ARCHIVED`).
   - *AC & STS:* `AC-F08-01..07` mapped to `TEST-F08-01..07` (API/DB integration).
2. **SR-01 & NFR-13 Ledger Sprint 2 Rules & Concurrency (`BR-01..08`, `NFR-03`, `NFR-09`, `NFR-13`):**
   - *Design & Layers:* `src/domain/ledger/index.ts` supports all Sprint 2 targets (`LOAN_GIVEN`, `LOAN_TAKEN` borrowing, `CASH` transfers) and excludes `voidedAt != null` rows. `src/routes/transactions.ts` acquires deterministic `SELECT id FROM "Account" WHERE id IN (...) ORDER BY id FOR UPDATE` locks inside `prisma.$transaction` before balance derivation. No schema or UI change.
   - *AC & STS:* `AC-SR01-S2-01..02`, `AC-NFR13-01` mapped to `TEST-SR01-S2-01`, `TEST-NFR13-01` (`Promise.all` concurrent 700 THB payments against 1,000 THB Cash → `[201, 422]`).
3. **F-09 Loans Given (`FR-16`, `FR-17`, `BR-03`, `BR-05`, `BR-08`):**
   - *Design & Layers:* Payment line to `LOAN_GIVEN` (`owed + a`); Receipt line from `LOAN_GIVEN` (`owed - a`, capped at owed amount per `BR-08`). Excluded from income/expense (`BR-05`). No schema change; Payment/Receipt UI dropdowns updated.
   - *AC & STS:* `AC-F09-01..04` mapped to `TEST-F09-UI`, `TEST-F09-01..04`.
4. **F-10 Borrowing (`FR-18`, `BR-03`, `BR-05`):**
   - *Design & Layers:* Receipt line to `LOAN_TAKEN` (`Cash + a`, `debt + a`), excluded from income (`BR-05`). No schema change; Receipt UI dropdown updated.
   - *AC & STS:* `AC-F10-01..03` mapped to `TEST-F10-01..03`.
5. **F-11 Transfers Between Cash/Bank Accounts (`FR-19`, `BR-04`, `BR-05`, `BR-07`):**
   - *Design & Layers:* Payment to another `CASH` account and Receipt from another `CASH` account; rejects self-target (`422 SELF_TARGET_DISALLOWED`) and source Cash overdraft (`422 OVERDRAFT_DISALLOWED`); excluded from income/expense. No schema change; Payment/Receipt UI dropdowns updated.
   - *AC & STS:* `AC-F11-01..04` mapped to `TEST-F11-01..04`.
6. **F-12 Transaction Corrections with Audit Trail (`FR-20`, `BR-19`, `NFR-03`):**
   - *Design & Layers:* Prisma migration `20261204214000_transaction_corrections` adds `voidedAt` and `replacedById` on `Transaction`. `POST /api/transactions/:id/correct` locks original + accounts (`FOR UPDATE`), re-derives balances excluding original, validates replacement, creates replacement, and voids original atomically. Rejects double-void (`409 TRANSACTION_ALREADY_VOIDED`) and foreign access (`404`). UI adds "Correct" button, `#correctTransactionModal`, and `VOIDED`/`CORRECTED` badges.
   - *AC & STS:* `AC-F12-01..05` mapped to `TEST-F12-UI`, `TEST-F12-01..05`.

### B.2 Sprint 2 Feature Completion Table

| Feature | AC Covered | Implementation | Executed Verification | Result | Accepted Release |
|---|---|---|---|---|---|
| **F-08** Account Management | `AC-F08-01..07` | `src/routes/accounts.ts`, `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/accounts/accountManagement.test.ts` | **Pass** | `v0.2.0-sprint2` (PR `#100`) |
| **SR-01 / NFR-13** Ledger & Concurrency | `AC-SR01-S2-01..02`, `AC-NFR13-01` | `src/domain/ledger/index.ts`, `src/routes/transactions.ts` | `tests/domain/ledger.test.ts` + `concurrency.test.ts` | **Pass** | `v0.2.0-sprint2` (PR `#101`) |
| **F-09** Loans Given | `AC-F09-01..04` | `src/domain/ledger/index.ts`, `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/transactions/loansGiven.test.ts` | **Pass** | `v0.2.0-sprint2` (PR `#102`) |
| **F-10** Borrowing | `AC-F10-01..03` | `src/domain/ledger/index.ts`, `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/transactions/borrowing.test.ts` | **Pass** | `v0.2.0-sprint2` (PR `#103`) |
| **F-11** Cash/Bank Transfers | `AC-F11-01..04` | `src/domain/ledger/index.ts`, `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/transactions/transfers.test.ts` | **Pass** | `v0.2.0-sprint2` (PR `#104`) |
| **F-12** Transaction Corrections | `AC-F12-01..05` | `prisma/schema.prisma`, `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/transactions/corrections.test.ts` | **Pass** | `v0.2.0-sprint2` (PR `#105`) |

### B.3 Selected Program & Verification Evidence
1. **Program Demonstration 1 — F-12 Transaction Corrections (`AC-F12-01..04`, `v0.2.0-sprint2`):**
   - *Role:* `USER` (`demo.user1@example.test`) | *Precondition:* Bank = 5,000 THB, Payment 1,000 THB to Dining.
   - *Steps & Persistence:* `POST /api/transactions/:id/correct` with 1,200 THB → returns `201 Created`; `GET /api/accounts` shows Bank = 3,800 THB; `GET /api/summary/income-expense` shows Expense = 1,200 THB; `GET /api/transactions` shows original row with `voidedAt != null` & `replacedById`, plus replacement row with `replacesId`.
   - *Rule Rejection:* Second `/correct` on voided original returns `409 TRANSACTION_ALREADY_VOIDED`; correction exceeding Cash balance returns `422 OVERDRAFT_DISALLOWED` with original `voidedAt === null`.
2. **Program Demonstration 2 — F-09 Loans Given (`AC-F09-01..04`, `v0.2.0-sprint2`):**
   - *Role:* `USER` (`demo.user1@example.test`) | *Precondition:* Bank = 10,000 THB, Personal Loan (`LOAN_GIVEN`) = 0.
   - *Steps & Persistence:* Lend 2,000 THB via `POST /api/transactions/payment` → Bank = 8,000 THB, Loan Given = 2,000 THB, Expense = 0; Receive 1,200 THB repayment via `POST /api/transactions/receipt` → Bank = 9,200 THB, Loan Given = 800 THB, Income = 0.
   - *Rule & Access Rejection:* Repayment of 1,000 THB (two 500 THB lines) returns `422 REPAYMENT_EXCEEDS_DEBT`; targeting User 2's `LOAN_GIVEN` account returns `404 ACCOUNT_NOT_FOUND`.
3. **Program Demonstration 3 — Sprint 3 `F-14` Search & Filter (`AC-F14-01..04`, `v0.2.0-sprint2`):**
   - `GET /api/transactions?fromDate=2026-10-01&toDate=2026-10-31&minAmountMinor=50000&q=grocer` returns `200 OK` with matching transactions only; invalid range `fromDate > toDate` returns `400 INVALID_DATE_RANGE`.

### B.4 Automated Test Excerpts & TDD Red/Green Evidence

**Excerpt 1 — Domain / Cross-Feature Rule (`tests/transactions/corrections.test.ts`, `TEST-F12-01` & `TEST-F12-02`):**
```ts
const correctRes = await request(app)
  .post(`/api/transactions/${originalId}/correct`)
  .set('Cookie', cookie)
  .send({
    mainAccountId: bank.id, totalMinor: 120000, transactionDate: '2026-10-05',
    description: 'Dinner corrected',
    allocations: [{ targetAccountId: dining.id, amountMinor: 120000, memo: 'Dinner fixed' }]
  });
expect(correctRes.status).toBe(201);
const overviewRes = await request(app).get('/api/accounts').set('Cookie', cookie);
expect(overviewRes.body.accounts.find((a: any) => a.id === bank.id).balanceMinor).toBe(380000);
const summaryRes = await request(app)
  .get('/api/summary/income-expense?fromDate=2026-10-01&toDate=2026-10-31').set('Cookie', cookie);
expect(summaryRes.body.expenseMinor).toBe(120000);
```

**Excerpt 2 — Access Restriction (`tests/transactions/loansGiven.test.ts`, `TEST-F09-04`):**
```ts
const res = await request(app)
  .post('/api/transactions/payment')
  .set('Cookie', cookie1)
  .send({
    mainAccountId: user1Bank.id, totalMinor: 10000, transactionDate: '2026-10-05',
    allocations: [{ targetAccountId: user2LoanGiven.id, amountMinor: 10000 }]
  });
expect(res.status).toBe(404);
expect(res.body.error.code).toBe('ACCOUNT_NOT_FOUND');
```

**TDD Red/Green & Issue/PR Chains (2 Selected Chains):**
1. **Issue `#89` (`S2-03` — `SR-01` & `NFR-13`):** Branch `feature/s2-03-ledger-concurrency` | Author: `ciiraak` | Reviewer: `Matos07` | RED commit: `caaeaa7` (`TEST-SR01-S2-01` failed: `expected 110000 to be 100000`) | GREEN commits: `79b584f`, `f712626` | PR `#101` merged to `sprint-2-staging` on `2026-12-04` (CI pass) → Release PR `#109` (`v0.2.0-sprint2`).
2. **Issue `#93` (`S2-07` — `F-12` Corrections):** Branch `feature/s2-07-transaction-corrections` | Author: `ciiraak` | Reviewer: `Matos07` | RED commit: `403c15e` (`TEST-F12-UI` failed: missing `correctTransactionModal`) | GREEN commit: `384595b` | PR `#105` merged to `sprint-2-staging` on `2026-12-04` (CI run `47356707660` pass) → Release PR `#109` (`v0.2.0-sprint2`).

---

## Part C — Sprint 3 Contracts, Working Progress & Remaining-Work Plan (15 Points)

- **Sprint 3 Contracts (`docs/sprints/sprint-3/`):** Complete SDS, API/data/UI specs, AC, STS, and DoD committed in `6fbad4d` (`PR #99`) for `F-13` (Opening balance management), `F-14` (Search & filter), `F-15` (Favorites & duplication), `F-16` (Category spending summary), `F-17` (Reports), and `HR-01` (Hardening & `NFR-11` benchmark).
- **Implemented & Tested Sprint 3 Work:** `F-14` Search & Filter Transactions (`#94` / PR `#106` by `Matos07`, reviewed by `ciiraak`, merged into `v0.2.0-sprint2` / `7ccf91d`).

### Remaining-Work Plan (Target Completion: 13 December 2026)

| Feature or Defect | Current Status | Remaining Action | Owner & Target |
|---|---|---|---|
| **F-13** (`FR-12`) | Contract ready; backend `/correct` supports `OPENING_BALANCE` | Complete `TEST-F13-01..03` + "Edit Opening Balance" UI trigger | Ari (`ciiraak`); 2026-12-10 |
| **F-15** (`FR-26..28`, `BR-20`) | Contract ready | Add `isFavorite` migration, `/favorite` & `/duplicate` endpoints, UI, `TEST-F15-01..03` | Mathys (`Matos07`); 2026-12-11 |
| **F-16** (`FR-24`) | Contract ready | Implement `GET /api/summary/categories`, UI breakdown, `TEST-F16-01..03` | Ari (`ciiraak`); 2026-12-11 |
| **F-17** (`FR-25`) | Contract ready | Implement `/api/reports/monthly` & `/api/reports/loans`, UI tables, `TEST-F17-01..03` | Mathys (`Matos07`); 2026-12-12 |
| **HR-01** (`NFR-10`, `NFR-11`) | Contract ready | Run 5,000-tx p95 benchmark (`TEST-HR01-01`), 360px UI audit, UAT retest, final video, `v1.0.0` | Ari & Mathys (Pair); 2026-12-13 |

---

## Part D — Updated Requirements and Test Traceability (10 Points)

- **Updated Documents in Repository:** `docs/srs.md` (`v0.2`), `docs/features.md` (`v0.2`), `docs/system-sds.md` (`v2.0`), `docs/traceability.md` (`v0.2`), `docs/contributions.md`.
- **Summary of Baseline Coverage (`v0.2.0-sprint2`):**
  - **Implemented & Verified (`Passed`):** `FR-01`–`FR-11`, `FR-13`–`FR-23`, `BR-01`–`BR-19`, `BR-21`, `NFR-01`–`NFR-09`, `NFR-12`, `NFR-13`.
  - **Partial:** `NFR-10` (Sprint 1 screens verified; Sprint 2/3 full responsive audit scheduled in `HR-01`).
  - **Uncovered / Planned for Sprint 3 (by 13 Dec):** `FR-12` (`F-13`), `FR-24` (`F-16`), `FR-25` (`F-17`), `FR-26`–`FR-28` & `BR-20` (`F-15`), `NFR-11` (`HR-01`).
  - Complete row-by-row matrix is maintained in `docs/traceability.md` (`Requirement -> Feature -> Sprint -> AC/NFR -> Planned Test -> Actual File -> Result & Version`).

---

## Part E — Integrated Release Candidate, Deployment & Reproduction (15 Points)

### E.1 Build & Automated Test Output on `main` (`7ccf91d`, CI Run `48485101254`)
- **Command:** `npm ci && npx prisma generate && npx prisma migrate deploy && npm run seed && npm test && npm run build`
- **Observed Output:**
  - `Test Files  22 passed (22)`
  - `Tests       144 passed (144)` (`0` failed, `0` skipped)
  - `Duration    63.02s`
  - `tsc` (`npm run build`): exit code `0`
  - `docker build -t moneylogger:test .`: exit code `0`

### E.2 Deployment Status & Readiness Review
- **GCP Cloud Run Status:** Prior Sprint 1 deployment (`https://sc3de6abc-4d7hbszvwq-as.a.run.app`) is currently unreachable at the DB layer (`GET /api/ready` returns `{"status":"error","db":"disconnected"}`) because the course GCP project `cpe-se-course-2026` (`670075229477`) experienced a billing interruption that suspended the Cloud SQL instance (`sc3de6abc-migrate` fails to connect). We reported this to the TA and followed their guidance to complete and verify all work locally.
- **Local Container Deployment (`v0.2.0-sprint2`, `7ccf91d`):** `docker-compose.yml` runs PostgreSQL 16 + `npx prisma migrate deploy && npm run seed && node dist/server.js`, serving the full integrated application on `http://localhost:3000`.

### E.3 Setup & Reproduction Summary
- **Dependencies:** Node.js 24, Docker Desktop (or PostgreSQL 16).
- **Environment Variables (`.env.example`, no real secrets):** `PORT=3000`, `NODE_ENV=development`, `DATABASE_URL="postgresql://moneylogger:moneylogger_secret@localhost:5432/moneylogger?schema=public"`, `SESSION_SECRET`, `SEED_PASSWORD`.
- **1-Command Local Docker Run:** `docker compose up --build` → open `http://localhost:3000`.
- **Local Test Run (with Postgres running):** `docker compose up -d postgres && npx prisma migrate deploy && npm run seed && npm test`.
- **Synthetic Demo Accounts (password from `SEED_PASSWORD`):** `demo.user1@example.test` (`USER`), `demo.user2@example.test` (`USER`), `demo.admin@example.test` (`ADMINISTRATOR`).

### E.4 Submission Checklist
- [x] Every required part (A–E) and navigation table included.
- [x] Full engineering contracts, AC, STS, traceability, and completion/status tables included.
- [x] Incomplete/planned Sprint 3 work (`F-13`, `F-15`–`F-17`, `HR-01`) and GCP Cloud SQL status disclosed honestly.
- [x] Assessed commit (`7ccf91d`), tag (`v0.2.0-sprint2`), and CI run (`48485101254`) identified.
- [x] Submitted release is on `main`, reproducible locally via `docker compose up --build`.
