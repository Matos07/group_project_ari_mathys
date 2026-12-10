# CPE 334 Project Deliverable 2 — Sprint 2 Completion and Sprint 3 Progress

**Course:** CPE 334 Software Engineering | Semester 1/2026  
**Theme:** 7 — Personal Money and Expense Logging System (**MoneyLogger**)  
**Team:** Ari CLEMENT--KOKKONEN (`69540460006`, `@ciiraak`) & Mathys PORTERAT (`69650460017`, `@Matos07`)  
**Repository:** https://github.com/Matos07/group_project_ari_mathys  
**Immutable Submitted Tag / Commit:** `v0.2.0-sprint2` (`7ccf91d457c5775bd6c4bf2b24bfcb9e76080639` on `main`)  
**Deployed Application URL & Version:**  
- **GCP Cloud Run (Sprint 1 / Lab 5–6):** https://sc3de6abc-4d7hbszvwq-as.a.run.app (Revision `sc3de6abc-00006-c8g`; note: GCP Cloud SQL on course project `cpe-se-course-2026` `#670075229477` is currently suspended/disconnected after a course billing interruption — see Part E)  
- **Local Reproducible Container Deployment:** `http://localhost:3000` (`docker compose up --build` on `v0.2.0-sprint2` / `7ccf91d`)

---

## Contents & Navigation Table

| Rubric Part | Section Title | PDF Pages | Key IDs Covered |
|---|---|---|---|
| **Part A** | Sprint 1 Continuity & Change Status (5 pts) | pp. 2–3 | `v0.1.0-sprint1`, `v0.1.1-sprint1-fix`, `CONT-S1-01`, `L5-CHG-01`, `L5-DEF-01`, `#73`–`#76`, `D-26`–`D-27` |
| **Part B** | Sprint 2 Contracts, Completion & Verification (25 pts) | pp. 4–14 | `F-08`–`F-12`, `SR-01`, `NFR-13`, PRs `#99`–`#105`, TDD Red/Green, 2 Test Excerpts, 2 Issue/PR Chains |
| **Part C** | Sprint 3 Contracts, Working Progress & 13 Dec Plan (15 pts) | pp. 15–19 | `F-13`–`F-17`, `HR-01`, `F-14` (`PR #106`), Remaining-Work Table with Dependencies |
| **Part D** | Updated SRS, Feature Inventory, System SDS & Traceability (10 pts) | pp. 20–36 | Complete `docs/srs.md`, `docs/features.md`, `docs/system-sds.md`, `docs/traceability.md` |
| **Part E** | Integrated Release Candidate, Deployment, Setup & Checklist (15 pts) | p. 37 | CI Run `48485101254` (`22/22` files, `144/144` tests), Docker/GCP Status, Reproduction & Checklist |

---

## Part A — Sprint 1 Continuity and Change Status (5 Points)


**Sprint:** 2 (Deliverable 2)  
**Issue:** `#95` (`S2-09`)  
**Date:** 2026-12-04  

---

### 1. Accepted Sprint 1 Baseline & Continuity Evidence

- **Initial Sprint 1 + Lab 5 Release Tag:** `v0.1.0-sprint1` (`5398affee8fdbd47302f97ea2fbed41198aaf1dd` on `main`, PR `#47`, deployed to Cloud Run revision `sc3de6abc-00006-c8g`).
- **Corrected Sprint 1 Release Tag (Post-Lab 6 UAT):** `v0.1.1-sprint1-fix` (`ab578532cfece93d56f710c6548a1349ed5975b4` on `main`, PR `#83`, `deploy.yml` verified).
- **Continuity Verification on Sprint 2 Candidate:**
  - Automated end-to-end continuity test [`tests/regression/sprint1_continuity.test.ts`](../../../tests/regression/sprint1_continuity.test.ts) (`CONT-S1-01`) executes the full SRS 4.4 worked example (opening balance 50,000 THB, salary receipt 30,000 THB, multi-line card charge 1,200 THB, partial card repayment 700 THB -> Bank 79,300 THB, Card debt 500 THB, Income 30,000 THB, Expense 1,200 THB) plus core rejections (`BR-01`, `BR-07`, `BR-08`, `BR-10`, `BR-16`).
  - All existing Sprint 1 test suites (`auth`, `admin`, `accounts`, `transactions`, `platform`, `regression`) continue to run and pass in CI on the Sprint 2 candidate.

---

### 2. Change & Defect Register (Labs 5–7 Findings)

| ID | Source | Affected Requirement / Feature | Accepted Decision | Status | Fix / Change Release | Re-test Outcome |
|---|---|---|---|---|---|---|
| **L5-CHG-01** | Lab 5 (Cloud Deployment) | `SR-02`, `NFR-07`, `NFR-12` | Migrate Prisma datasource from SQLite (`file:./dev.db`) to PostgreSQL 16 for Cloud SQL persistence | **Resolved** | `v0.1.0-sprint1` (`5398aff`, PR `#47`) | Passed in CI & Cloud Run health/persistence smoke check |
| **L5-DEF-01** | Lab 5 (Deployment) | `F-01`, `SR-02` | Fix Cloud Run startup seed, `SESSION_SECRET` binding, and `moneylogger-migrate` job command | **Resolved** | `v0.1.0-sprint1` (`5398aff`, PRs `#38`, `#41`, `#43`, `#46`) | Passed post-deploy smoke test (`sc3de6abc-00006-c8g`) |
| **#73 (`UAT-DEF-01`)** | Lab 6 (Team 1 UAT) | `BR-09`, `F-04`–`F-07` | Add strict `YYYY-MM-DD` calendar-date validator rejecting impossible dates like `2026-02-30` with `400 INVALID_DATE` | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`, PR `#78`) | `def73_invalid_calendar_date.test.ts` (5/5 PASS) + Partner Gate G4 Accepted |
| **#74 (`UAT-DEF-02`)** | Lab 6 (Team 1 UAT) | `F-05`, `F-06`, `D-15`, `NFR-08` | Guard `allocations` against `null` / non-object entries returning `400 INVALID_INPUT` instead of `500` | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`, PR `#80`) | `receipt.test.ts` & `payment.test.ts` PASS + Partner Gate G4 Accepted |
| **#75 (`UAT-DEF-03`)** | Lab 6 (Team 1 UAT) | `NFR-10`, `F-07` (`FR-22`) | Surface `400 INVALID_DATE_RANGE` error message in `fetchSummary()` UI instead of silently returning | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`, PR `#79`) | `def75_summary_date_range_error.test.ts` (2/2 PASS) + Partner Gate G4 Accepted |
| **#76 (`UAT-DEF-04`)** | Lab 6 (Team 1 UAT) | `BR-09`, `F-04` | Enforce `date <= today` and `dateInput.max = today` on opening balance endpoint & modal | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`, PR `#81`) | `openingBalance.test.ts` PASS + Partner Gate G4 Accepted |
| **Lab 7** | Lab 7 (Rule Change) | — | No separate Lab 7 rule change was required/applied in this repository beyond Sprint 2 `F-12` (`BR-19`) | **N/A** | — | — |

---

### 3. Approved Baseline Revisions & Rationale

1. **Database Engine (`D-26`):** Switched Prisma datasource from SQLite to PostgreSQL 16 (`v0.1.0-sprint1`) to support Cloud SQL persistence (`NFR-07`) and row-level `SELECT ... FOR UPDATE` locking (`NFR-13`) in Sprint 2.
2. **Transaction Audit Fields (`D-27`):** Added nullable `voidedAt` and unique `replacedById` self-relation on `Transaction` (`migration 20261204214000_transaction_corrections`) to implement `F-12` / `BR-19` without mutating or deleting historical records.
3. **Sprint 3 Working Progress Selection:** Selected `F-14` (Search & Filter Transactions, `FR-23`) as the meaningful Sprint 3 workflow implemented and tested in Deliverable 2 (`S2-08`, PR `#106`), while keeping `F-13`, `F-15`, `F-16`, `F-17`, and `HR-01` under full Sprint 3 contracts for completion by 13 December.

### Approved Baseline Revisions (`docs/decisions.md`)
- **D-26 (PostgreSQL 16 Datasource):** Migrated Prisma datasource from SQLite to PostgreSQL 16 for Cloud SQL persistence (`NFR-07`) and `SELECT ... FOR UPDATE` row-level concurrency locking (`NFR-13`).
- **D-27 (Void/Replace Audit Linkage on Transaction):** Added nullable `voidedAt` and unique `replacedById` self-relation on `Transaction` (`migration 20261204214000_transaction_corrections`) for `F-12` (`BR-19`) without mutating or deleting historical rows.

---

## Part B — Sprint 2 Contracts, Working Increment & Verification (25 Points)

### B.1 Complete Pre-Implementation Sprint 2 Contracts (`#87` / PR `#99`)
All Sprint 2 contracts were committed in `docs/sprints/sprint-2/` (`6fbad4d`) before any implementation code. Full contracts follow verbatim below:

### Engineering Contract: F-08 Account Management

**Feature ID:** `F-08`  
**Feature Name:** Account Management (Create, Rename, Archive)  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-03` (Account Overview)  
**Linked Requirements:** FR-09, FR-10, BR-10, BR-11, BR-13, BR-14, BR-16, NFR-01, NFR-10  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

#### 1. Feature SDS (Design & Invariants)

##### 1.1 Behavior & Workflow
1. **Create Account Workflow:**
   - User opens the "Create Account" modal/form on the Overview dashboard.
   - Selects `type` (`CASH`, `LOAN_TAKEN`, `LOAN_GIVEN`, `INCOME`, `EXPENSE`), `subtype` (`WALLET`, `BANK` for `CASH`; `CREDIT_CARD`, `OTHER_LOAN` for `LOAN_TAKEN`; `NONE` for `LOAN_GIVEN`, `INCOME`, `EXPENSE`), and `name` (trimmed, 1–80 chars).
   - Server validates uniqueness of `name` per user (case-insensitive, BR-14) and valid type/subtype pairing.
   - Account is persisted with `isActive = true` and appears immediately in the overview and transaction dropdowns.
2. **Rename & Archive Workflow:**
   - User selects "Rename" or "Archive" on an existing own account.
   - Rename updates `name` after checking case-insensitive uniqueness among the user's other accounts (BR-14). `type` and `subtype` cannot be changed after creation (BR-13).
   - Archive sets `isActive = false`. Historical transactions and derived balances remain intact in history/audit, while archived accounts cannot be selected as `mainAccountId` or `targetAccountId` in any new transaction (BR-11).

##### 1.2 Layer Impact
- **Data / Prisma:** No schema change required (`Account` model already has `type`, `subtype`, `name`, `isActive`, `@@unique([userId, name])`). Note: case-insensitive uniqueness is enforced in the service/route layer before insert/update.
- **Domain:** No change to `src/domain/ledger/index.ts`.
- **API:** Add `POST /api/accounts` and `PATCH /api/accounts/:id`. Update `GET /api/accounts` to optionally support `?includeArchived=true` (default `false` or return `isActive` flag so UI can filter active vs archived).
- **UI:** Add "New Account" modal and per-account "Rename" / "Archive" actions in `src/views/overviewHtml.ts`.

---

#### 2. Technical Specifications

##### 2.1 API Endpoints
- `POST /api/accounts`
  - **Auth:** `USER` role required (`401` unauthenticated, `403` `ADMINISTRATOR`).
  - **Body:** `{ "type": "CASH", "subtype": "BANK", "name": "Savings" }`
  - **Response `201 Created`:** `{ "account": { "id": "...", "type": "CASH", "subtype": "BANK", "name": "Savings", "isActive": true, "balanceMinor": 0 } }`
  - **Errors:**
    - `400 INVALID_INPUT`: missing/empty/overlong name (> 80 chars), invalid `type` or invalid `type`/`subtype` combination.
    - `409 DUPLICATE_ACCOUNT_NAME`: user already has an account with the same name (case-insensitive, BR-14).
- `PATCH /api/accounts/:id`
  - **Auth:** `USER` role required; resource must belong to `req.user.id` (foreign account returns `404 ACCOUNT_NOT_FOUND`, BR-10).
  - **Body:** `{ "name"?: "New Name", "isActive"?: false }` (if `type` or `subtype` is supplied and differs from existing, return `422 ACCOUNT_TYPE_IMMUTABLE` per BR-13).
  - **Response `200 OK`:** `{ "account": { "id": "...", "type": "...", "subtype": "...", "name": "...", "isActive": ... } }`
  - **Errors:** `400 INVALID_INPUT`, `404 ACCOUNT_NOT_FOUND`, `409 DUPLICATE_ACCOUNT_NAME`, `422 ACCOUNT_TYPE_IMMUTABLE`.

##### 2.2 Validation, Boundaries & Permissions
- Name trimmed; empty string or length > 80 rejected (`400`).
- Allowed `(type, subtype)` pairs:
  - `CASH`: `WALLET` or `BANK`
  - `LOAN_TAKEN`: `CREDIT_CARD` or `OTHER_LOAN`
  - `LOAN_GIVEN`, `INCOME`, `EXPENSE`: `NONE` (default `NONE` if omitted)
- Archived account (`isActive === false`) rejected with `422 ACCOUNT_ARCHIVED` when referenced in `POST /api/transactions/opening-balance`, `POST /api/transactions/receipt`, `POST /api/transactions/payment`, or `POST /api/transactions/:id/correct`.

---

#### 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-F08-01** | Create valid account | User posts `{ type: "CASH", subtype: "BANK", name: "Savings" }` | `201 Created`; account persisted with `isActive: true` and `balanceMinor: 0`. |
| **AC-F08-02** | Reject duplicate name (case-insensitive) | User already has `"Bank"`; posts `{ name: "bank", ... }` | `409 Conflict` with `DUPLICATE_ACCOUNT_NAME` (BR-14). |
| **AC-F08-03** | Reject invalid type/subtype pair | User posts `{ type: "INCOME", subtype: "BANK", name: "Side" }` | `400 Bad Request` with `INVALID_INPUT`. |
| **AC-F08-04** | Rename own account | User patches own account with `{ name: "Main Wallet" }` | `200 OK`; name updated in DB and overview. |
| **AC-F08-05** | Reject type change on update | User patches own account with `{ type: "EXPENSE" }` | `422 Unprocessable Entity` with `ACCOUNT_TYPE_IMMUTABLE` (BR-13). |
| **AC-F08-06** | Archive account & block new transactions | User patches `{ isActive: false }`, then submits receipt/payment using it | Archive returns `200 OK`; subsequent transaction returns `422 ACCOUNT_ARCHIVED` (BR-11). |
| **AC-F08-07** | Cross-user & role isolation | User B patches User A's account; Admin calls `POST /api/accounts` | Foreign account returns `404` (BR-10); Admin returns `403` (BR-16); unauth returns `401` (NFR-01). |

---

#### 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F08-01** | AC-F08-01 | API/DB Integration | `POST /api/accounts` with valid Cash/Bank payload, then `GET /api/accounts`. | Status `201`; account appears in `GET /api/accounts` with `balanceMinor: 0`. |
| **TEST-F08-02** | AC-F08-02 | API/DB Integration | `POST /api/accounts` with `"cash wallet"` when `"Cash Wallet"` exists. | Status `409`, `error.code === 'DUPLICATE_ACCOUNT_NAME'`. |
| **TEST-F08-03** | AC-F08-03 | API Integration | `POST /api/accounts` with `type: 'INCOME', subtype: 'WALLET'`. | Status `400`, `error.code === 'INVALID_INPUT'`. |
| **TEST-F08-04** | AC-F08-04 | API/DB Integration | `PATCH /api/accounts/:id` with `{ name: 'Updated Bank' }`. | Status `200`; DB record has updated name. |
| **TEST-F08-05** | AC-F08-05 | API Integration | `PATCH /api/accounts/:id` attempting to change `type`. | Status `422`, `error.code === 'ACCOUNT_TYPE_IMMUTABLE'`. |
| **TEST-F08-06** | AC-F08-06 | API/DB Integration | Archive account via `PATCH`, then `POST /api/transactions/receipt` with that account. | Archive `200`; receipt `422 ACCOUNT_ARCHIVED`; DB transaction count unchanged. |
| **TEST-F08-07** | AC-F08-07 | API Integration | User 2 `PATCH` User 1 account; Admin `POST /api/accounts`; Unauth `POST /api/accounts`. | `404`, `403`, and `401` respectively. |

---

#### 5. Definition of Done
- `POST /api/accounts`, `PATCH /api/accounts/:id`, archived-account transaction guard, and UI controls implemented.
- Red tests committed before implementation; all `TEST-F08-01..07` passing in CI.
- Teammate PR review completed and merged to `sprint-2-staging`.

---

### Engineering Contract: SR-01 Sprint 2 Extensions & NFR-13 Concurrency Protection

**Contract ID:** `SR-01 / NFR-13`  
**Title:** Ledger Engine Sprint 2 Allocation Rules & Concurrent Overdraft Prevention  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `SR-01` (Sprint 1 Ledger Engine)  
**Linked Requirements:** SR-01, BR-01..08, NFR-03, NFR-04, NFR-09, NFR-13  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

#### 1. Feature SDS (Design & Invariants)

##### 1.1 Behavior & Workflow
1. **Sprint 2 Ledger Target Matrix (BR-03, BR-06, D-09):**
   - `PAYMENT` from `CASH` or `LOAN_TAKEN`:
     - `EXPENSE` -> expense total `+ a`
     - `LOAN_TAKEN` -> debt `- a` (repayment cap BR-08)
     - `LOAN_GIVEN` -> owed `+ a` (**F-09**)
     - `CASH` -> target balance `+ a` (**F-11**)
   - `RECEIPT` into `CASH`:
     - `INCOME` -> income total `+ a`
     - `LOAN_GIVEN` -> owed `- a` (repayment cap BR-08, **F-09**)
     - `LOAN_TAKEN` -> debt `+ a` (**F-10**)
     - `CASH` -> source balance `- a` (overdraft check BR-07 on source `CASH`, **F-11**)
   - `BR-04` (self-target disallowed) applies to all lines including `CASH` transfers.
   - `BR-07` (no negative `CASH` balance) applies both to `PAYMENT` main `CASH` account and to `RECEIPT` source `CASH` transfer-out accounts.
   - `BR-08` (repayment cap) applies both to `PAYMENT` -> `LOAN_TAKEN` and `RECEIPT` -> `LOAN_GIVEN`, summing all lines targeting the same loan account in the transaction.
2. **Concurrency Overdraft Protection (NFR-13):**
   - Inside `prisma.$transaction`, before deriving balances and inserting a `PAYMENT` or `RECEIPT` (or correction), acquire PostgreSQL row-level locks (`SELECT id FROM "Account" WHERE id IN (...) ORDER BY id FOR UPDATE`) on all involved accounts in deterministic ID order (preventing deadlocks).
   - Derive current balances from committed non-voided transactions *after* acquiring the row locks, then run `validateTransaction`.
   - If two concurrent requests attempt to spend from the same `CASH` account whose balance only covers one request, the second request blocks on `FOR UPDATE`, sees the updated post-commit balance, and fails with `422 INSUFFICIENT_BALANCE`.

##### 1.2 Layer Impact
- **Domain (`src/domain/ledger/index.ts`):** Update `validateTransaction` and `deriveBalances` to support all Sprint 2 target rules and voided-transaction exclusion (`voidedAt != null` skipped).
- **Routes / DB (`src/routes/transactions.ts`):** Lock involved `Account` rows with `FOR UPDATE` inside `prisma.$transaction` before balance derivation and write.
- **UI:** No UI change in this contract (consumed by F-09, F-10, F-11, F-12).
- **Data / Prisma:** No schema migration needed for `FOR UPDATE` locking.

---

#### 2. Technical Specifications
- **Locking query (PostgreSQL):**
  `await tx.$queryRaw\`SELECT id FROM "Account" WHERE id IN (${Prisma.join(sortedAccountIds)}) FOR UPDATE\`;`
- **Error codes:** `INSUFFICIENT_BALANCE` (422), `REPAYMENT_EXCEEDS_DEBT` (422), `INVALID_ALLOCATION_TARGET` (422), `SELF_TARGET_DISALLOWED` (422).

---

#### 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-SR01-S2-01** | All Sprint 2 target types validated & derived | Unit inputs for `LOAN_GIVEN`, `LOAN_TAKEN` borrowing, and `CASH` transfers | `validateTransaction` accepts valid pairs and `deriveBalances` computes exact satang balances. |
| **AC-SR01-S2-02** | Transfer-out Cash overdraft rejected | `RECEIPT` into Bank B with transfer-out line from Bank A exceeding Bank A's balance | `validateTransaction` returns `valid: false`, `INSUFFICIENT_BALANCE`. |
| **AC-NFR13-01** | Concurrent payments cannot overdraw Cash | Cash balance = 1,000 THB; two concurrent `POST /api/transactions/payment` requests of 700 THB each | Exactly one succeeds (`201`), one is rejected (`422 INSUFFICIENT_BALANCE`), final Cash balance = 300 THB (>= 0). |

---

#### 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-SR01-S2-01** | AC-SR01-S2-01 | Unit | `ledger.test.ts` cases for `LOAN_GIVEN` lend/repay, `LOAN_TAKEN` borrow, `CASH` transfer. | All assertions pass; `src/domain/ledger` coverage >= 80% (NFR-09). |
| **TEST-SR01-S2-02** | AC-SR01-S2-02 | Unit | `validateTransaction` on `RECEIPT` with `CASH` source having insufficient balance. | Returns `{ valid: false, errorCode: 'INSUFFICIENT_BALANCE' }`. |
| **TEST-NFR13-01** | AC-NFR13-01 | API/DB Integration | `Promise.all` firing two 700 THB payments simultaneously against a 1,000 THB Cash account. | Responses are `[201, 422]`; DB balance is 300 THB; never negative. |

---

#### 5. Definition of Done
- `src/domain/ledger/index.ts` updated with >= 80% line coverage.
- `FOR UPDATE` locking active in transaction endpoints.
- Red tests committed before implementation; `TEST-SR01-S2-01`, `TEST-SR01-S2-02`, and `TEST-NFR13-01` passing against PostgreSQL.

---

### Engineering Contract: F-09 Loans Given (Lend & Receive Repayment)

**Feature ID:** `F-09`  
**Feature Name:** Loans Given: Lend and Receive Repayment  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-05`, `F-06`, `F-08`, `SR-01`  
**Linked Requirements:** FR-16, FR-17, BR-01..05, BR-07..11, NFR-03  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

#### 1. Feature SDS (Design & Invariants)

##### 1.1 Behavior & Workflow
1. **Lending Money (Payment -> `LOAN_GIVEN`):**
   - User creates a Payment from a `CASH` or `LOAN_TAKEN` account and adds an allocation line targeting an active `LOAN_GIVEN` account (e.g., "Friend Bob").
   - Effect: `LOAN_GIVEN` owed balance increases by `amountMinor` (`owed + a`). Main `CASH` decreases (or `LOAN_TAKEN` debt increases). Does **not** count as expense (BR-05).
2. **Receiving Repayment (Receipt -> `LOAN_GIVEN`):**
   - User creates a Receipt into a `CASH` account and adds an allocation line targeting an active `LOAN_GIVEN` account.
   - Effect: `CASH` balance increases by `amountMinor`; `LOAN_GIVEN` owed balance decreases by `amountMinor` (`owed - a`). Does **not** count as income (BR-05).
   - Validation (BR-08): Total repayment amount across all lines targeting the same `LOAN_GIVEN` account in the transaction must not exceed its current outstanding owed amount.

##### 1.2 Layer Impact
- **Data / Prisma:** No schema change required (`AccountType.LOAN_GIVEN` already exists).
- **Domain:** Handled by `SR-01` Sprint 2 extension.
- **API:** `POST /api/transactions/payment` and `POST /api/transactions/receipt` accept `LOAN_GIVEN` target accounts.
- **UI:** Payment modal and Receipt modal target dropdowns include active `LOAN_GIVEN` accounts.

---

#### 2. Technical Specifications

##### 2.1 API Endpoints
- `POST /api/transactions/payment` with `allocations: [{ targetAccountId: "<loanGivenId>", amountMinor: 50000 }]` -> `201 Created`.
- `POST /api/transactions/receipt` with `allocations: [{ targetAccountId: "<loanGivenId>", amountMinor: 30000 }]` -> `201 Created`.
- **Errors:**
  - `422 REPAYMENT_EXCEEDS_DEBT`: receipt repayment exceeds `LOAN_GIVEN` outstanding owed amount (BR-08).
  - `422 INSUFFICIENT_BALANCE`: lending from `CASH` exceeds available balance (BR-07).
  - `422 ACCOUNT_ARCHIVED`: target `LOAN_GIVEN` account is archived (BR-11).
  - `404 ACCOUNT_NOT_FOUND`: foreign `LOAN_GIVEN` account (BR-10).

---

#### 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-F09-01** | Lend money from Cash to Loan Given | Bank = 10,000 THB; Payment 2,000 THB to `LOAN_GIVEN` | `201 Created`; Bank = 8,000 THB; Loan Given owed = 2,000 THB; Expense summary = 0. |
| **AC-F09-02** | Receive partial repayment on Loan Given | Loan Given owed = 2,000 THB; Receipt 1,200 THB into Bank from `LOAN_GIVEN` | `201 Created`; Bank increases by 1,200 THB; Loan Given owed = 800 THB; Income summary = 0. |
| **AC-F09-03** | Reject repayment exceeding owed amount | Loan Given owed = 800 THB; Receipt 1,000 THB (or two lines 500 + 500) | `422 REPAYMENT_EXCEEDS_DEBT`; balances unchanged (NFR-03). |
| **AC-F09-04** | Foreign Loan Given isolation | User 1 targets User 2's `LOAN_GIVEN` account | `404 ACCOUNT_NOT_FOUND` (BR-10). |

---

#### 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F09-01** | AC-F09-01 | API/DB Integration | `POST /api/transactions/payment` to `LOAN_GIVEN`, then check `GET /api/accounts` and `GET /api/summary`. | Status `201`; owed increased; expense total unchanged. |
| **TEST-F09-02** | AC-F09-02 | API/DB Integration | `POST /api/transactions/receipt` from `LOAN_GIVEN`, then check `GET /api/accounts` and `GET /api/summary`. | Status `201`; owed decreased; income total unchanged. |
| **TEST-F09-03** | AC-F09-03 | API/DB Integration | `POST /api/transactions/receipt` with two lines summing above owed balance. | Status `422 REPAYMENT_EXCEEDS_DEBT`; DB row count unchanged. |
| **TEST-F09-04** | AC-F09-04 | API Integration | User 1 posts payment/receipt referencing User 2's `LOAN_GIVEN` ID. | Status `404 ACCOUNT_NOT_FOUND`. |

---

#### 5. Definition of Done
- Lending and Loan-Given repayment supported in API, ledger, and UI.
- Red tests committed before implementation; `TEST-F09-01..04` passing.

---

### Engineering Contract: F-10 Borrowing (New Loan Taken)

**Feature ID:** `F-10`  
**Feature Name:** Borrowing (New Loan Taken)  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-05`, `F-08`, `SR-01`  
**Linked Requirements:** FR-18, BR-01..05, BR-09..11, NFR-03  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

#### 1. Feature SDS (Design & Invariants)

##### 1.1 Behavior & Workflow
1. **Borrowing Workflow (Receipt -> `LOAN_TAKEN`):**
   - User opens "Receive Money" and selects a receiving `CASH` account (e.g., Bank).
   - Adds an allocation line targeting an active `LOAN_TAKEN` account (e.g., Personal Loan or Credit Card cash advance).
   - Effect: `CASH` balance increases by `amountMinor`; `LOAN_TAKEN` outstanding debt increases by `amountMinor` (`debt + a`).
   - Does **not** count as income in `GET /api/summary` (BR-05).

##### 1.2 Layer Impact
- **Data / Prisma:** No schema change required (`AccountType.LOAN_TAKEN` already exists).
- **Domain:** Handled by `SR-01` Sprint 2 extension.
- **API:** `POST /api/transactions/receipt` accepts `LOAN_TAKEN` target accounts.
- **UI:** Receipt modal target dropdown includes active `LOAN_TAKEN` accounts.

---

#### 2. Technical Specifications
- `POST /api/transactions/receipt` with `allocations: [{ targetAccountId: "<loanTakenId>", amountMinor: 1000000 }]` -> `201 Created`.
- **Errors:** `422 ACCOUNT_ARCHIVED` (BR-11), `404 ACCOUNT_NOT_FOUND` (BR-10), `422 ALLOCATION_SUM_MISMATCH` (BR-01), `422 FUTURE_DATE_DISALLOWED` (BR-09).

---

#### 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-F10-01** | Borrow into Cash from Loan Taken | Bank = 5,000 THB, Loan Debt = 0; Receipt 10,000 THB into Bank from Loan Taken | `201 Created`; Bank = 15,000 THB; Loan Debt = 10,000 THB; Income summary = 0. |
| **AC-F10-02** | Mixed receipt (Income + Borrowing) | Receipt 15,000 THB: 5,000 Income + 10,000 Loan Taken | `201 Created`; Income summary += 5,000 THB; Loan Debt += 10,000 THB. |
| **AC-F10-03** | Reject archived Loan Taken target | Target `LOAN_TAKEN` is archived (`isActive: false`) | `422 ACCOUNT_ARCHIVED`; DB unchanged (NFR-03). |

---

#### 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F10-01** | AC-F10-01 | API/DB Integration | `POST /api/transactions/receipt` targeting `LOAN_TAKEN`, check `GET /api/accounts` & `GET /api/summary`. | Status `201`; debt increased; income total = 0. |
| **TEST-F10-02** | AC-F10-02 | API/DB Integration | `POST /api/transactions/receipt` with one `INCOME` line and one `LOAN_TAKEN` line. | Status `201`; income total reflects only `INCOME` line. |
| **TEST-F10-03** | AC-F10-03 | API Integration | `POST /api/transactions/receipt` targeting archived `LOAN_TAKEN` account. | Status `422 ACCOUNT_ARCHIVED`. |

---

#### 5. Definition of Done
- Borrowing via Receipt supported in API, ledger, and UI.
- Red tests committed before implementation; `TEST-F10-01..03` passing.

---

### Engineering Contract: F-11 Transfers Between Cash/Bank Accounts

**Feature ID:** `F-11`  
**Feature Name:** Transfers Between Cash/Bank Accounts  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-05`, `F-06`, `F-08`, `SR-01`  
**Linked Requirements:** FR-19, BR-01..05, BR-07, BR-09..11, NFR-03  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

#### 1. Feature SDS (Design & Invariants)

##### 1.1 Behavior & Workflow
1. **Transfer Out (Payment -> `CASH`):**
   - User creates a Payment from `CASH` (or `LOAN_TAKEN` cash advance) and allocates a line to another active `CASH` account.
   - Effect: Source `CASH` balance `- a` (subject to BR-07 no-overdraft check), target `CASH` balance `+ a`.
2. **Transfer In (Receipt -> `CASH`):**
   - User creates a Receipt into destination `CASH` and allocates a line from another active `CASH` account.
   - Effect: Destination `CASH` balance `+ a`, source `CASH` balance `- a` (subject to BR-07 no-overdraft check on the source `CASH` account).
3. **Invariants:**
   - Self-transfer (`targetAccountId === mainAccountId`) is rejected with `422 SELF_TARGET_DISALLOWED` (BR-04).
   - Transfers never count as income or expense (BR-05).

##### 1.2 Layer Impact
- **Data / Prisma:** No schema change required.
- **Domain:** Handled by `SR-01` Sprint 2 extension.
- **API:** `POST /api/transactions/payment` and `POST /api/transactions/receipt` accept `CASH` target accounts (when `targetAccountId !== mainAccountId`).
- **UI:** Payment and Receipt target dropdowns include other active `CASH` accounts.

---

#### 2. Technical Specifications
- `POST /api/transactions/payment` (Cash A -> Cash B) and `POST /api/transactions/receipt` (Cash B <- Cash A) -> `201 Created`.
- **Errors:** `422 SELF_TARGET_DISALLOWED` (BR-04), `422 INSUFFICIENT_BALANCE` (BR-07), `422 ACCOUNT_ARCHIVED` (BR-11), `404 ACCOUNT_NOT_FOUND` (BR-10).

---

#### 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-F11-01** | Transfer via Payment | Bank = 10,000 THB, Wallet = 500 THB; Payment 2,000 THB from Bank to Wallet | `201 Created`; Bank = 8,000 THB; Wallet = 2,500 THB; Income/Expense = 0. |
| **AC-F11-02** | Transfer via Receipt | Bank = 8,000 THB, Wallet = 2,500 THB; Receipt 1,000 THB into Bank from Wallet | `201 Created`; Bank = 9,000 THB; Wallet = 1,500 THB; Income/Expense = 0. |
| **AC-F11-03** | Reject self-transfer | Main = Bank, Target = Bank | `422 SELF_TARGET_DISALLOWED` (BR-04). |
| **AC-F11-04** | Reject overdraft on transfer | Wallet = 500 THB; Receipt 1,000 THB into Bank from Wallet | `422 INSUFFICIENT_BALANCE` (BR-07); balances unchanged. |

---

#### 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F11-01** | AC-F11-01 | API/DB Integration | `POST /api/transactions/payment` from Bank to Wallet, check balances & summary. | Status `201`; Bank -2k, Wallet +2k; summary unchanged. |
| **TEST-F11-02** | AC-F11-02 | API/DB Integration | `POST /api/transactions/receipt` into Bank from Wallet, check balances & summary. | Status `201`; Bank +1k, Wallet -1k; summary unchanged. |
| **TEST-F11-03** | AC-F11-03 | API Integration | `POST /api/transactions/payment` with `targetAccountId === mainAccountId`. | Status `422 SELF_TARGET_DISALLOWED`. |
| **TEST-F11-04** | AC-F11-04 | API/DB Integration | `POST /api/transactions/receipt` transferring more than source Cash balance. | Status `422 INSUFFICIENT_BALANCE`; DB unchanged. |

---

#### 5. Definition of Done
- Cash/Bank transfers supported via both Payment and Receipt in API, ledger, and UI.
- Red tests committed before implementation; `TEST-F11-01..04` passing.

---

### Engineering Contract: F-12 Transaction Corrections with Audit Trail

**Feature ID:** `F-12`  
**Feature Name:** Transaction Corrections with Audit Trail  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-07`, `F-09`, `F-10`, `F-11`, `SR-01`  
**Linked Requirements:** FR-20, BR-06..08, BR-10, BR-19, NFR-03  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

#### 1. Feature SDS (Design & Invariants)

##### 1.1 Behavior & Workflow
1. **Correction Workflow (Void + Linked Replacement):**
   - User clicks "Correct" on a non-voided transaction in History (`GET /api/transactions`).
   - User edits the replacement details (e.g., `mainAccountId`, `totalMinor`, `transactionDate`, `description`, `allocations`) and submits to `POST /api/transactions/:id/correct`.
   - Inside a single atomic `prisma.$transaction` with `FOR UPDATE` account locks:
     1. Verify original transaction exists, belongs to `req.user.id` (404 if foreign, BR-10), and is not already voided (`409 TRANSACTION_ALREADY_VOIDED`).
     2. Derive balances **excluding** the original transaction (and all other voided transactions) so the replacement is validated against the clean state (BR-06, BR-07, BR-08).
     3. Validate the replacement transaction (same rules as `OPENING_BALANCE`, `RECEIPT`, or `PAYMENT`, including active accounts BR-11 and future-date check BR-09).
     4. Create the replacement transaction (`replacesId = original.id`) and mark the original as voided (`voidedAt = now()`, `replacedById = replacement.id`).
   - **Audit Trail (BR-19):** The original transaction is **never deleted**; it remains visible in `GET /api/transactions` with `voidedAt` and `replacedById` populated, while excluded from derived balances and income/expense totals.

##### 1.2 Layer Impact
- **Data / Prisma (`prisma/schema.prisma`):** Add `voidedAt DateTime?`, `replacedById String? @unique`, and self-relation `replaces Transaction? @relation("TransactionCorrection", fields: [replacedById], references: [id])` / `replacedTransaction Transaction? @relation("TransactionCorrection")` + Prisma migration.
- **Domain (`src/domain/ledger/index.ts`):** `deriveBalances` and `computeIncomeExpenseSummary` skip any transaction where `voidedAt != null`.
- **API:** `POST /api/transactions/:id/correct`; update `GET /api/transactions` to include `voidedAt`, `replacedById`, and `replacesId` so the UI displays the audit trail.
- **UI (`src/views/overviewHtml.ts`):** Add "Correct" button on active history rows, pre-filled correction modal, and "VOIDED (Replaced)" badge on voided rows.

---

#### 2. Technical Specifications

##### 2.1 API Endpoint
- `POST /api/transactions/:id/correct`
  - **Auth:** `USER` role required (`401` unauth, `403` `ADMINISTRATOR`, `404` foreign transaction).
  - **Body:** Replacement payload matching `RECEIPT`/`PAYMENT` (`mainAccountId`, `totalMinor`, `transactionDate`, `description`, `allocations`) or `OPENING_BALANCE` (`amountMinor`, `date`, `description`).
  - **Response `201 Created`:** `{ "voidedTransactionId": "...", "replacementTransaction": { ... } }`
  - **Errors:**
    - `404 TRANSACTION_NOT_FOUND`: missing or foreign transaction (BR-10).
    - `409 TRANSACTION_ALREADY_VOIDED`: original was already corrected/voided.
    - `422 INSUFFICIENT_BALANCE` / `REPAYMENT_EXCEEDS_DEBT` / `ALLOCATION_SUM_MISMATCH` / `FUTURE_DATE_DISALLOWED` / `ACCOUNT_ARCHIVED`: replacement fails validation; original remains unvoided (NFR-03).

---

#### 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-F12-01** | Correct an existing payment | Original payment 1,000 THB -> Dining; correct to 1,200 THB -> Dining | `201 Created`; original has `voidedAt` & `replacedById`; balances & expense summary reflect 1,200 THB (not 2,200). |
| **AC-F12-02** | Original remains visible in history | After correction, call `GET /api/transactions` | Both voided original and replacement appear in history with audit linkage (BR-19). |
| **AC-F12-03** | Reject double-correction | Call `POST /api/transactions/:id/correct` again on already-voided original | `409 TRANSACTION_ALREADY_VOIDED`; balances unchanged. |
| **AC-F12-04** | Atomic rollback on invalid replacement | Correction would overdraw Cash (BR-07) | `422 INSUFFICIENT_BALANCE`; original remains active (not voided, NFR-03). |
| **AC-F12-05** | Cross-user isolation | User B tries to correct User A's transaction | `404 TRANSACTION_NOT_FOUND` (BR-10). |

---

#### 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F12-01** | AC-F12-01 | API/DB Integration | Create payment 1,000 THB, call `POST /api/transactions/:id/correct` with 1,200 THB, check balances & summary. | Status `201`; Bank & Expense reflect 1,200 THB only. |
| **TEST-F12-02** | AC-F12-02 | API/DB Integration | `GET /api/transactions` after correction. | Original present with `voidedAt != null` and `replacedById` matching new ID. |
| **TEST-F12-03** | AC-F12-03 | API Integration | `POST /api/transactions/:id/correct` twice on same original ID. | Second call returns `409 TRANSACTION_ALREADY_VOIDED`. |
| **TEST-F12-04** | AC-F12-04 | API/DB Integration | `POST /api/transactions/:id/correct` with amount exceeding Cash balance. | Status `422 INSUFFICIENT_BALANCE`; original `voidedAt` remains `null`. |
| **TEST-F12-05** | AC-F12-05 | API Integration | User 2 calls `/correct` on User 1's transaction. | Status `404 TRANSACTION_NOT_FOUND`. |

---

#### 5. Definition of Done
- Prisma migration applied, correction endpoint + ledger exclusion + history audit UI implemented.
- Red tests committed before implementation; `TEST-F12-01..05` passing.

---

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
3. **Program Demonstration 3 — Sprint 3 F-14 Search & Filter (`AC-F14-01..04`, `v0.2.0-sprint2`):**
   - `GET /api/transactions?fromDate=2026-10-01&toDate=2026-10-31&minAmountMinor=50000&q=grocer` returns `200 OK` with matching transactions only; invalid range `fromDate > toDate` returns `400 INVALID_DATE_RANGE`.
4. **Program Demonstration 4 — Sprint 1 Continuity (`CONT-S1-01`, `v0.2.0-sprint2`):**
   - Full SRS 4.4 worked example executes end-to-end (Bank = 79,300 THB, Card debt = 500 THB, Income = 30,000 THB, Expense = 1,200 THB) and rejects `BR-01` (`422 ALLOCATION_SUM_MISMATCH`), `BR-07` (`422 OVERDRAFT_DISALLOWED`), `BR-08` (`422 REPAYMENT_EXCEEDS_DEBT`), `BR-10` (`404`), and `BR-16` (Admin `403`).

### B.4 Automated Test Excerpts, TDD Red/Green Evidence & Issue/PR Chains

**Excerpt 1 — Domain / Cross-Feature Rule (`tests/transactions/corrections.test.ts`, `TEST-F12-01` & `TEST-F12-02`):**
```ts
const correctRes = await request(app)
  .post('/api/transactions/' + originalId + '/correct')
  .set('Cookie', cookie)
  .send({
    mainAccountId: bank.id,
    totalMinor: 120000,
    transactionDate: '2026-10-05',
    description: 'Dinner corrected',
    allocations: [{ targetAccountId: dining.id, amountMinor: 120000, memo: 'Dinner fixed' }]
  });
expect(correctRes.status).toBe(201);
const overviewRes = await request(app).get('/api/accounts').set('Cookie', cookie);
expect(overviewRes.body.accounts.find((a: any) => a.id === bank.id).balanceMinor).toBe(380000);
const summaryRes = await request(app)
  .get('/api/summary/income-expense?fromDate=2026-10-01&toDate=2026-10-31')
  .set('Cookie', cookie);
expect(summaryRes.body.expenseMinor).toBe(120000);
```

**Excerpt 2 — Access Restriction (`tests/transactions/loansGiven.test.ts`, `TEST-F09-04`):**
```ts
const res = await request(app)
  .post('/api/transactions/payment')
  .set('Cookie', cookie1)
  .send({
    mainAccountId: user1Bank.id,
    totalMinor: 10000,
    transactionDate: '2026-10-05',
    allocations: [{ targetAccountId: user2LoanGiven.id, amountMinor: 10000 }]
  });
expect(res.status).toBe(404);
expect(res.body.error.code).toBe('ACCOUNT_NOT_FOUND');
```

**TDD Red/Green & 2 Selected Issue/PR Chains:**
1. **Issue `#89` (`S2-03` — `SR-01` & `NFR-13`):** Branch `feature/s2-03-ledger-concurrency` | Author: `ciiraak` | Reviewer: `Matos07` | RED commit: `caaeaa7` (`TEST-SR01-S2-01` failed: `expected 110000 to be 100000`) | GREEN commits: `79b584f`, `f712626` | PR `#101` merged to `sprint-2-staging` on `2026-12-04` (CI run `47346331467` pass) → Release PR `#109` (`v0.2.0-sprint2`).
2. **Issue `#93` (`S2-07` — `F-12` Corrections):** Branch `feature/s2-07-transaction-corrections` | Author: `ciiraak` | Reviewer: `Matos07` | RED commit: `403c15e` (`TEST-F12-UI` failed: missing `correctTransactionModal`) | GREEN commit: `384595b` | PR `#105` merged to `sprint-2-staging` on `2026-12-04` (CI run `47356707660` pass) → Release PR `#109` (`v0.2.0-sprint2`).

---

## Part C — Sprint 3 Contracts, Working Progress & Remaining-Work Plan (15 Points)

### C.1 Complete Pre-Implementation Sprint 3 Contracts (`#87` / PR `#99`)
All Sprint 3 contracts were committed in `docs/sprints/sprint-3/` (`6fbad4d`). Full contracts follow verbatim below:

### Engineering Contract: F-13 Opening Balance Management

**Feature ID:** `F-13` | **Sprint:** Sprint 3 | **Linked Requirements:** FR-12, BR-02, BR-06, BR-07, BR-09, BR-10, BR-12, BR-19  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

#### 1. Feature SDS & Workflow
- Allows a user to edit an existing `OPENING_BALANCE` transaction by invoking the audit correction mechanism (`F-12`): the previous opening balance transaction is marked voided (`voidedAt`, `replacedById`) and a new `OPENING_BALANCE` transaction is linked (`replacesId`), preserving the previous value in the audit history (FR-12, BR-19).
- **Data / Prisma:** Reuses `F-12` void/replacement fields on `Transaction` (no additional schema change).
- **API:** `POST /api/transactions/:id/correct` (when original `kind === 'OPENING_BALANCE'`) or `PATCH /api/transactions/opening-balance/:id` delegating to the same atomic void+replace logic.
  - Validates `amountMinor` (positive integer <= 1,000,000,000), `date` (valid calendar date <= today, BR-09), and ensures resulting Cash balance across subsequent transactions does not become negative (BR-07).
- **UI:** "Edit Opening Balance" button next to accounts with an existing opening balance, opening a pre-filled modal and showing previous values in History.

#### 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F13-01** | Edit existing opening balance | `201 Created`; old opening balance voided & visible in audit trail; account balance reflects new opening balance. |
| **AC-F13-02** | Reject edit causing negative Cash balance | `422 INSUFFICIENT_BALANCE`; original opening balance remains active. |
| **AC-F13-03** | Foreign opening balance isolation | `404 TRANSACTION_NOT_FOUND` (BR-10). |

#### 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F13-01** | AC-F13-01 | API/DB Integration | Record opening balance 5,000 THB, edit to 8,000 THB, check `GET /api/accounts` & `GET /api/transactions`. | Status `201`; balance = 8,000 THB; old row has `voidedAt`. |
| **TEST-F13-02** | AC-F13-02 | API/DB Integration | Opening balance 5,000 THB, payment 4,000 THB, attempt to edit opening balance to 2,000 THB. | Status `422 INSUFFICIENT_BALANCE`. |
| **TEST-F13-03** | AC-F13-03 | API Integration | User B attempts to edit User A's opening balance. | Status `404`. |

#### 4. Definition of Done
- Opening balance edit + audit history + UI modal implemented and `TEST-F13-01..03` passing.

---

### Engineering Contract: F-14 Search and Filter Transactions

**Feature ID:** `F-14` | **Sprint:** Sprint 3 (Targeted for Sprint 2 progress in S2-08) | **Linked Requirements:** FR-23, BR-10, NFR-01, NFR-10  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

#### 1. Feature SDS & Workflow
- Extends `GET /api/transactions` with optional query parameters:
  - `fromDate` (`YYYY-MM-DD`), `toDate` (`YYYY-MM-DD`) — validates calendar date and `fromDate <= toDate` (`400 INVALID_DATE_RANGE`).
  - `accountId` — matches transactions where `mainAccountId === accountId` OR any allocation line has `targetAccountId === accountId` (must belong to user or return empty/404 if non-existent).
  - `minAmountMinor`, `maxAmountMinor` — non-negative integers; `min <= max` (`400 INVALID_INPUT`).
  - `q` — case-insensitive substring match against `transaction.description` OR any `allocation.memo`.
- **Data / Prisma:** No schema change required.
- **UI:** Filter bar above the Transaction History table in `src/views/overviewHtml.ts` with Date From, Date To, Account dropdown, Min/Max THB, Search text, Apply, and Reset buttons.

#### 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F14-01** | Filter by date range & account | `200 OK`; returns only matching transactions, newest first, paginated. |
| **AC-F14-02** | Filter by amount range & text `q` | `200 OK`; matches description or allocation memo (case-insensitive) within `[min, max]`. |
| **AC-F14-03** | Invalid range (`fromDate > toDate` or `min > max`) | `400 INVALID_DATE_RANGE` / `400 INVALID_INPUT`. |
| **AC-F14-04** | User isolation & auth | Returns only `req.user.id` transactions (BR-10); unauth returns `401` (NFR-01). |

#### 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F14-01** | AC-F14-01 | API/DB Integration | `GET /api/transactions?fromDate=2026-10-01&toDate=2026-10-31&accountId=...`. | Status `200`; only matching transactions returned. |
| **TEST-F14-02** | AC-F14-02 | API/DB Integration | `GET /api/transactions?minAmountMinor=50000&maxAmountMinor=200000&q=grocer`. | Status `200`; matching memo/description within range. |
| **TEST-F14-03** | AC-F14-03 | API Integration | `GET /api/transactions?fromDate=2026-11-10&toDate=2026-11-01`. | Status `400 INVALID_DATE_RANGE`. |
| **TEST-F14-04** | AC-F14-04 | API Integration | User 2 searches with User 1's `accountId` or text. | Status `200` with 0 items (never leaks User 1 data). |

#### 4. Definition of Done
- Query filters implemented in `GET /api/transactions` and History UI; `TEST-F14-01..04` passing.

---

### Engineering Contract: F-15 Favorites and Duplication

**Feature ID:** `F-15` | **Sprint:** Sprint 3 | **Linked Requirements:** FR-26, FR-27, FR-28, BR-10, BR-20  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

#### 1. Feature SDS & Workflow
- **Favorites (FR-26, FR-27, BR-20):**
  - Users can mark/unmark any of their own transactions as favorite (`PATCH /api/transactions/:id/favorite` with `{ isFavorite: boolean }`) and list favorites (`GET /api/transactions/favorites` or `GET /api/transactions?favoritesOnly=true`).
  - Favorites are private to their owner (`404` on foreign transaction, BR-10).
- **Duplication (FR-28, BR-20):**
  - `GET /api/transactions/:id/duplicate` returns an unsaved draft payload (`kind`, `mainAccountId`, `totalMinor`, `description`, `allocations`, `transactionDate: today`) without persisting anything to the DB.
  - UI "Duplicate" button opens the Receipt or Payment modal pre-filled with the draft; nothing is saved until the user submits.
- **Data / Prisma:** Add `isFavorite Boolean @default(false)` on `Transaction` + Prisma migration.

#### 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F15-01** | Mark/unmark & list favorites | `200 OK`; `GET /api/transactions/favorites` returns only user's favorited transactions. |
| **AC-F15-02** | Duplicate creates unsaved draft | `GET /api/transactions/:id/duplicate` returns pre-filled JSON; DB transaction count unchanged. |
| **AC-F15-03** | Foreign favorite/duplicate isolation | User B accessing User A's transaction gets `404` (BR-10, BR-20). |

#### 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F15-01** | AC-F15-01 | API/DB Integration | `PATCH /api/transactions/:id/favorite` `{ isFavorite: true }`, then `GET /api/transactions/favorites`. | Status `200`; transaction listed; unmark removes it. |
| **TEST-F15-02** | AC-F15-02 | API/DB Integration | `GET /api/transactions/:id/duplicate`, check `prisma.transaction.count()`. | Status `200` with draft fields; count unchanged. |
| **TEST-F15-03** | AC-F15-03 | API Integration | User 2 calls `/favorite` or `/duplicate` on User 1 transaction. | Status `404`. |

#### 4. Definition of Done
- `isFavorite` migration, favorite endpoints, duplicate draft endpoint, and UI controls implemented; `TEST-F15-01..03` passing.

---

### Engineering Contract: F-16 Category Spending Summary

**Feature ID:** `F-16` | **Sprint:** Sprint 3 | **Linked Requirements:** FR-24, BR-05, BR-10, NFR-11  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

#### 1. Feature SDS & Workflow
- Computes total spending per `EXPENSE` account for a given date range (`from`, `to`), excluding voided transactions and excluding non-expense flows (transfers, repayments, loans given, opening balances per BR-05).
- **Data / Prisma:** No schema change required.
- **API:** `GET /api/summary/categories?from=YYYY-MM-DD&to=YYYY-MM-DD`
  - **Response `200 OK`:** `{ "from": "...", "to": "...", "totalExpenseMinor": 120000, "categories": [{ "accountId": "...", "name": "Dining", "amountMinor": 80000, "formatted": "800.00 THB" }] }` (sorted descending by `amountMinor`).
  - **Errors:** `400 INVALID_DATE`, `400 INVALID_DATE_RANGE` (`from > to`).
- **UI:** Category Spending breakdown panel/table under Period Summary.

#### 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F16-01** | Category totals for period | `200 OK`; sums only non-voided `EXPENSE` allocation lines in `[from, to]`. |
| **AC-F16-02** | Excludes non-expense lines | Loan repayments, lending, transfers, and voided transactions do not appear in category spending (BR-05). |
| **AC-F16-03** | Invalid date range | `400 INVALID_DATE_RANGE`. |

#### 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F16-01** | AC-F16-01 | API/DB Integration | Record Dining 800, Groceries 400, query `GET /api/summary/categories`. | Status `200`; Dining 80000, Groceries 40000, total 120000. |
| **TEST-F16-02** | AC-F16-02 | API/DB Integration | Include a card repayment + voided expense in same range. | Neither included in category totals. |
| **TEST-F16-03** | AC-F16-03 | API Integration | `GET /api/summary/categories?from=2026-11-10&to=2026-11-01`. | Status `400 INVALID_DATE_RANGE`. |

#### 4. Definition of Done
- Category spending endpoint and UI breakdown implemented; `TEST-F16-01..03` passing.

---

### Engineering Contract: F-17 Reports (Monthly Income/Expense/Net & Outstanding Loans)

**Feature ID:** `F-17` | **Sprint:** Sprint 3 | **Linked Requirements:** FR-25, BR-05, BR-06, BR-10  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

#### 1. Feature SDS & Workflow
- Provides on-screen reports (no file export per Q-04):
  1. **Monthly Income / Expense / Net Report (`GET /api/reports/monthly?year=YYYY`):** 12 monthly buckets (`YYYY-01`..`YYYY-12`) with `incomeMinor`, `expenseMinor`, and `netMinor` from non-voided transactions (BR-05).
  2. **Outstanding Loans Report (`GET /api/reports/loans`):** Lists all `LOAN_TAKEN` accounts (current debt) and `LOAN_GIVEN` accounts (current amount owed) with totals (BR-06).
- **Data / Prisma:** No schema change required.
- **UI:** "Reports" section/tab on the Overview dashboard displaying both tables.

#### 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F17-01** | Monthly report aggregates correctly | `200 OK`; returns monthly `incomeMinor`, `expenseMinor`, `netMinor` excluding transfers/loans/voided. |
| **AC-F17-02** | Outstanding loans report | `200 OK`; lists all `LOAN_TAKEN` and `LOAN_GIVEN` balances matching derived balances. |
| **AC-F17-03** | Role & user isolation | Only `req.user.id` data returned (BR-10); Admin gets `403` (BR-16); unauth gets `401`. |

#### 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F17-01** | AC-F17-01 | API/DB Integration | Seed transactions across 2 months + transfer, call `GET /api/reports/monthly?year=2026`. | Status `200`; monthly buckets match exact income/expense/net. |
| **TEST-F17-02** | AC-F17-02 | API/DB Integration | Create borrowing + lending + repayment, call `GET /api/reports/loans`. | Status `200`; `loansTaken` and `loansGiven` totals match `GET /api/accounts`. |
| **TEST-F17-03** | AC-F17-03 | API Integration | Admin & unauth calls to `/api/reports/*`. | `403` and `401`. |

#### 4. Definition of Done
- Monthly and Loans reports endpoints and UI tables implemented; `TEST-F17-01..03` passing.

---

### Engineering Contract: HR-01 Product Hardening & Performance Benchmark

**Contract ID:** `HR-01` | **Sprint:** Sprint 3 | **Linked Requirements:** NFR-10, NFR-11  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

#### 1. Scope & Verification Plan
- **NFR-10 (UI States & Responsiveness):** Audit all Sprint 1, Sprint 2, and Sprint 3 screens for validation, loading, empty, and error states, and verify usability at `360px` mobile width.
- **NFR-11 (Performance Benchmark):** Run automated benchmark script generating 5,000 synthetic transactions for a user and measuring p95 latency of `GET /api/transactions` and `GET /api/summary` — target `<= 500 ms`.
- **Full Regression & UAT Retest:** Execute full automated suite, verify all UAT defects resolved, record final demo video, and tag `v1.0.0` by 13 December 2026.

#### 2. Acceptance Criteria & STS
| Test ID | Linked NFR | Level | Action | Expected Result |
|---|---|---|---|---|
| **TEST-HR01-01** | NFR-11 | Performance Script | Seed 5,000 transactions; measure 50 requests to `/api/transactions` & `/api/summary`. | p95 response time <= 500 ms. |
| **TEST-HR01-02** | NFR-10 | UI / Responsive Check | Inspect all forms/tables at 360px width + verify loading/empty/error states. | No horizontal overflow; all 4 UI states present. |

---

### C.2 Implemented & Tested Sprint 3 Progress
- **F-14 Search & Filter Transactions (`FR-23`):** Implemented and tested in Issue `#94` / PR `#106` (Branch `feature/s2-08-search-filter`, Author: `Matos07`, Reviewer: `ciiraak`, merged `2026-12-04` into `sprint-2-staging` and `v0.2.0-sprint2` / `7ccf91d`), verified by `tests/transactions/searchFilter.test.ts`.

### C.3 Explicit Remaining-Work Plan (Target Completion: 13 December 2026)

| Feature or Defect | Current Status | Dependencies | Remaining Action | Owner & Target |
|---|---|---|---|---|
| **F-13** (`FR-12`) | Contract ready; `POST /api/transactions/:id/correct` supports `OPENING_BALANCE` | `F-04`, `F-12` | Expose `openingBalanceTxId` in `GET /api/accounts`, add "Edit Opening Balance" UI trigger, complete `TEST-F13-01..03` | Ari (`ciiraak`); 2026-12-10 |
| **F-15** (`FR-26..28`, `BR-20`) | Contract ready | `F-07` | Add `isFavorite` migration, `/favorite` & `/duplicate` endpoints, UI controls, `TEST-F15-01..03` | Mathys (`Matos07`); 2026-12-11 |
| **F-16** (`FR-24`) | Contract ready | `F-07` | Implement `GET /api/summary/categories`, UI breakdown, `TEST-F16-01..03` | Ari (`ciiraak`); 2026-12-11 |
| **F-17** (`FR-25`) | Contract ready | `F-07`, `F-16` | Implement `/api/reports/monthly` & `/api/reports/loans`, UI tables, `TEST-F17-01..03` | Mathys (`Matos07`); 2026-12-12 |
| **HR-01** (`NFR-10`, `NFR-11`) | Contract ready | `F-13`–`F-17` | Run 5,000-tx p95 benchmark (`TEST-HR01-01`), 360px UI audit, UAT retest, final video, `v1.0.0` | Ari & Mathys (Pair); 2026-12-13 |

---

## Part D — Updated Requirements, Feature Inventory, System SDS & Traceability (10 Points)

### D.1 Complete Software Requirements Specification (`docs/srs.md`)
### Software Requirements Specification - Personal Money and Expense Logging System

**Course:** CPE 334, Semester 1/2026 | **Theme:** 7 - Personal Money and Expense Logging System
**Team:** Ari CLEMENT--KOKKONEN - 69540460006 and Mathys PORTERAT - 69650460017 | **Repository:** : https://github.com/Matos07/group_project_ari_mathys
**Document version:** v0.2 (Sprint 2 + Sprint 3 progress) - 2026-12-04
**Related documents:** `docs/decisions.md`, `docs/features.md`, `docs/traceability.md`, `docs/sprints/plan.md`

#### 1. Stakeholder problem and context

A person needs one place to track money: bank and wallet balances, credit-card spending, personal loans
(given and taken), income and expenses. Today this is done with memory, paper or loose spreadsheets, which makes
it hard to answer simple questions: *How much do I have? How much do I owe on my card? Where did my money go
this month?* The most error-prone part is a single real-life payment that does several things at once, for example
one card payment that covers groceries, a friend's loan and a transfer.

The product is a multi-user web application. Each user owns private financial accounts and transactions. A
transaction records one real movement of money and splits it into **allocation lines** that say where the money
went or came from. The system keeps every balance consistent and separates real income/expenses from
internal movements (transfers, borrowing, loan repayments, opening balances).

**Chosen context:** an individual tracking personal finances in Thai baht (THB), using synthetic demo data.

#### 2. Actors

| Actor | Responsibilities |
|---|---|
| **User** | Owns private accounts and transactions. Records opening balances, receipts and payments, reviews balances, history and summaries. Cannot see other users' data. |
| **Administrator** | Manages platform user accounts (list, enable, disable). Has no financial accounts and cannot read or modify any financial record or summary. |

There are no other human actors and no external systems (no bank integration, no payment gateway).

#### 3. Scope and exclusions

**In scope (whole product, delivered over three sprints):** authentication and roles; five account types; opening
balances; receipts and payments with allocation lines; loans given and taken with repayments; transfers; transaction
corrections with an audit trail; balances, history, income/expense summary, category spending, reports; search and
filtering; favorites and duplication; administrator user management.

**Explicit exclusions:**
- Period budgets, shared budgets, automatic recurring transactions and bank integration (excluded by the stakeholder brief).
- Multiple currencies and exchange rates; interest, fees or credit-limit calculation on loans and cards.
- Self-registration, password recovery, email verification, multiple roles per account, advanced account administration.
- File/receipt attachments, data import, notifications and a native mobile application.
- Real financial data: all data is synthetic.

#### 4. Product summary

##### 4.1 Account types

| Type | Subtypes | Meaning |
|---|---|---|
| Cash | Wallet, Bank | Money the user holds. Balance is the amount held. |
| Loan Taken | Credit card, Other loan | Money the user owes. Balance is the outstanding debt. |
| Loan Given | (none) | Money others owe the user. Balance is the amount owed to the user. |
| Income | (none) | Category of earnings (salary, interest earned). Accumulates a total. |
| Expense | (none) | Category of spending (dining, groceries, electricity, telecom). Accumulates a total. |

##### 4.2 Transaction forms

- **Payment / charge:** choose the account used (Cash, Bank, credit card or other Loan Taken). Allocate the total across Expense accounts, repayments of Loans Taken, new Loans Given, or transfers to another Cash account.
- **Receive money:** choose the Cash/Bank account receiving the money. Allocate the total across Income accounts, repayments of Loans Given, new borrowing on a Loan Taken account, or transfers from another Cash account.
- **Opening balance:** a dated starting amount on one Cash, Loan Taken or Loan Given account (no allocation lines).

##### 4.3 Balance-effect table (decision D-09)

Balances are derived from recorded transactions. "Debt" and "owed" are positive numbers.

**Payment from account S, one line of amount *a* to target T:**

| Main account S | Effect on S | Target T | Effect on T |
|---|---|---|---|
| Cash | balance - a | Expense | expense total + a |
| Cash | balance - a | Loan Taken (repayment) | debt - a |
| Cash | balance - a | Loan Given (new loan) | owed + a |
| Cash | balance - a | Cash (transfer in) | balance + a |
| Loan Taken (card/loan) | debt + a | any allowed target (same effects as above on T) | as above |

**Receipt into cash account D, one line of amount *a* from source T:**

| Main account D | Effect on D | Source T | Effect on T |
|---|---|---|---|
| Cash | balance + a | Income | income total + a |
| Cash | balance + a | Loan Given (repayment received) | owed - a |
| Cash | balance + a | Loan Taken (new borrowing) | debt + a |
| Cash | balance + a | Cash (transfer out of T) | balance - a |

**Opening balance of amount *a*:** Cash balance + a; Loan Taken debt + a; Loan Given owed + a. It never counts as income or expense.

##### 4.4 Worked example (Sprint 1 demonstration sequence)

| Step | Action | Result |
|---|---|---|
| 1 | Opening balance 50,000.00 on Bank | Bank 50,000.00 |
| 2 | Receive 30,000.00 into Bank, line: Income "Salary" 30,000.00 | Bank 80,000.00; income 30,000.00 |
| 3 | Charge 1,200.00 on Credit Card, lines: Expense "Dining" 800.00 + Expense "Groceries" 400.00 | Card debt 1,200.00; expenses 1,200.00 |
| 4 | Pay 700.00 from Bank, line: Loan Taken "Credit Card" (repayment) 700.00 | Bank 79,300.00; card debt 500.00; expenses still 1,200.00 |

Rejection examples: step 3 with lines 800.00 + 300.00 (sum mismatch, BR-01); a 100,000.00 payment from Bank (negative balance, BR-07);
a 600.00 card repayment when debt is 500.00 (BR-08); user B requesting user A's transaction (404, BR-10); the administrator calling a financial endpoint (403, BR-16).

#### 5. Requirements

Each requirement has a stable ID. The **Sprint** column is the sprint that establishes and verifies it
(see `docs/traceability.md` for the feature mapping and `docs/sprints/plan.md` for the plan).

##### 5.1 Functional requirements (FR)

| ID | Requirement | Sprint |
|---|---|---|
| FR-01 | An active user can log in with email and password and receives a server-side session carried by an httpOnly cookie. | 1 |
| FR-02 | A logged-in user can log out; the session is invalidated server-side and the old cookie no longer authenticates. | 1 |
| FR-03 | A logged-in user can retrieve their current identity (id, email, display name, role). | 1 |
| FR-04 | The backend authorizes every protected operation from the identity and role stored in the session: financial operations require role USER, user management requires ADMINISTRATOR. Client-supplied user IDs or roles are ignored. | 1 |
| FR-05 | An administrator can list platform user accounts (email, display name, role, active status) without any financial data. | 1 |
| FR-06 | An administrator can enable or disable another user account. | 1 |
| FR-07 | A user can view their cash and bank accounts with current balances. | 1 |
| FR-08 | A user can view outstanding loans taken (including credit-card debt) and amounts owed to them (loans given). | 1 |
| FR-09 | A user can create an account by choosing its type (Cash, Loan Given, Loan Taken, Income, Expense), subtype and name. | 2 |
| FR-10 | A user can rename or archive an account; archived accounts cannot be used in new transactions. | 2 |
| FR-11 | A user can record a dated opening balance for a Cash, Loan Taken or Loan Given account. | 1 |
| FR-12 | A user can modify an existing opening balance; the previous value stays in an audit history. | 3 |
| FR-13 | A user can record a 'Receive money' transaction into a cash or bank account, allocated across one or more income accounts. | 1 |
| FR-14 | A user can record a 'Payment/charge' transaction from a cash, bank, credit-card or other loan-taken account, allocated across one or more expense accounts. | 1 |
| FR-15 | A user can allocate part or all of a payment to the repayment of a loan taken (for example paying a credit card from a bank account). | 1 |
| FR-16 | A user can allocate part of a payment to a new loan given to someone. | 2 |
| FR-17 | A user can allocate part of a receipt to the repayment of a loan given. | 2 |
| FR-18 | A user can allocate part of a receipt to a new borrowing on a loan-taken account. | 2 |
| FR-19 | A user can transfer money between their own cash/bank accounts. | 2 |
| FR-20 | A user can correct a recorded transaction; the original stays visible in an audit trail. | 2 |
| FR-21 | A user can view their transaction history, newest first and paginated, with each transaction's allocation lines. | 1 |
| FR-22 | A user can view total income and total expenses for a date range. | 1 |
| FR-23 | A user can search and filter transactions by date range, account, amount range and text. | 3 |
| FR-24 | A user can view spending per expense category for a period. | 3 |
| FR-25 | A user can view reports: monthly income/expense/net and outstanding loans. | 3 |
| FR-26 | A user can mark and unmark a transaction as favorite. | 3 |
| FR-27 | A user can list their favorite transactions. | 3 |
| FR-28 | A user can duplicate a transaction into a new editable form pre-filled with the same details; nothing is stored until it is submitted. | 3 |

##### 5.2 Business rules (BR)

| ID | Rule | Sprint |
|---|---|---|
| BR-01 | A transaction has at least one allocation line, and the sum of its allocation lines equals the transaction total exactly. | 1 |
| BR-02 | Amounts are positive integers in minor units (satang); each line is at least 1 and a transaction total is at most 1,000,000,000 (10,000,000.00 THB). | 1 |
| BR-03 | Allowed allocation targets depend on the form. Payment: Expense, Loan Taken (repayment), Loan Given (new loan), Cash (transfer). Receipt: Income, Loan Given (repayment received), Loan Taken (new borrowing), Cash (transfer in). Any other target type is rejected. | 1 |
| BR-04 | An allocation line may not target the same account as the transaction's main account. | 1 |
| BR-05 | Only lines targeting Income accounts count as income and only lines targeting Expense accounts count as expenses. Transfers, borrowing, lending, loan repayments and opening balances never do. | 1 |
| BR-06 | Every transaction updates all involved balances according to the balance-effect table (SRS section 5.4); balances are derived from recorded transactions. | 1 |
| BR-07 | A transaction that would make a Cash account balance negative is rejected (checked on the resulting current balance). | 1 |
| BR-08 | A loan repayment (paid or received) may not exceed the outstanding amount of the target loan account, counting all lines of the same transaction. | 1 |
| BR-09 | A transaction date is a calendar date (Asia/Bangkok) and may not be in the future. | 1 |
| BR-10 | A user can only read or change their own accounts, transactions and summaries; requesting another user's resource answers 404, as if it did not exist. | 1 |
| BR-11 | Every account referenced by a transaction must belong to the transaction's owner and be active. | 1 |
| BR-12 | An opening balance applies only to Cash, Loan Taken or Loan Given accounts, is at least 1, and at most one exists per account in Sprint 1. | 1 |
| BR-13 | Account type is fixed at creation. Income and Expense accounts accumulate totals and hold no balance. | 1 |
| BR-14 | Account names are unique per user (case-insensitive). | 1 |
| BR-15 | The product is single-currency: all amounts are Thai baht (THB). | 1 |
| BR-16 | An administrator holds no financial accounts and cannot read or modify any user's financial records or summaries. | 1 |
| BR-17 | A disabled user cannot log in, and all of their sessions are revoked when the account is disabled. | 1 |
| BR-18 | An administrator cannot disable their own account or the last active administrator. | 1 |
| BR-19 | In Sprint 1 recorded transactions are immutable (no edit or delete operation exists). From Sprint 2, corrections keep the original and link a replacement. | 1 |
| BR-20 | Favorites are private to their owner. Duplicating a transaction creates an unsaved draft; nothing is stored until submitted. | 3 |
| BR-21 | A failed login returns one generic message that does not reveal whether the email exists. A disabled account is revealed only after a correct password. | 1 |

##### 5.3 Non-functional requirements (NFR)

| ID | Measurable target | Verification method | Sprint |
|---|---|---|---|
| NFR-01 | Every protected endpoint answers 401 to an unauthenticated request without any private data in the body. | API test iterating over every protected route | 1 |
| NFR-02 | Passwords are stored only as bcrypt hashes with cost factor 12; plaintext never appears in the database, logs or responses. | Integration test on stored hash + review | 1 |
| NFR-03 | A rejected transaction leaves the database unchanged: header, lines and balances are written atomically or not at all. | Integration test comparing row counts before/after a rejected request | 1 |
| NFR-04 | Monetary arithmetic is exact: amounts are integers end to end, with no floating-point sums. | Unit tests on sums (e.g. 3 lines of 1,000 + 1 + 1) and type review | 1 |
| NFR-05 | A session expires 8 hours after login; logout invalidates it immediately on the server. | API test with controllable clock + reuse-after-logout test | 1 |
| NFR-06 | A clean checkout can be installed, migrated, seeded, run and tested using at most 5 documented commands. | Manual run of the README on a fresh clone, result recorded | 1 |
| NFR-07 | Committed data survives an application restart (verified locally in Sprint 1; across redeployment in Lab 5). | Integration test restarting the app against the same database | 1 |
| NFR-08 | Error responses never contain stack traces, SQL, file paths or other users' identifiers. | API tests on error bodies | 1 |
| NFR-09 | The ledger domain module has at least 80% line coverage from automated tests. | Coverage report in the test run | 1 |
| NFR-10 | Every Sprint 1 screen has validation, loading, empty and error states and is usable at 360 px width; the rest of the product is checked in Sprint 3. | UI tests on Sprint 1 screens; full pass in Sprint 3 | 1 |
| NFR-11 | History and summary requests return in 500 ms or less (95th percentile) for a user with 5,000 transactions on a development machine. | Benchmark script on generated data | 3 |
| NFR-12 | All configuration comes from environment variables documented in .env.example; no secret or real password is committed. | Secret scan of the repository + review | 1 |
| NFR-13 | Two concurrent payments cannot together overdraw a Cash account. | Concurrency integration test | 2 |


NFR-07 is verified locally in Sprint 1 and across redeployment in Lab 5. NFR-10 is verified on Sprint 1 screens in
Sprint 1 and on the whole product in Sprint 3.

#### 6. Assumptions

| ID | Assumption |
|---|---|
| A-01 | All users and amounts are synthetic; THB is the only currency (BR-15). |
| A-02 | Dates are calendar dates in the Asia/Bangkok time zone; transactions carry no time of day. |
| A-03 | Accounts are seeded in Sprint 1; account creation arrives in Sprint 2 (FR-09). |
| A-04 | Seeded demo accounts are sufficient for authentication in Sprint 1; users do not self-register. |
| A-05 | A user's data volume stays in the low thousands of transactions (NFR-11). |
| A-06 | Demo passwords are supplied through the `SEED_PASSWORD` environment variable and are never committed. |

#### 7. Decisions and questions

Design decisions D-01 to D-27 are recorded with rationale in `docs/decisions.md`. The ones that shape requirements are:
money as integer minor units (D-06), balances derived from transactions (D-07), the allocation matrix (D-10), no overdraft
and repayment cap (D-11), immutability in Sprint 1 (D-13), 404 for foreign resources (D-15), PostgreSQL 16 + row locking (D-26),
and void/replace audit linkage for Sprint 2 corrections (D-27).

| ID | Question | Resolution |
|---|---|---|
| Q-01 | Is a Sprint 1 with seeded accounts (account creation in Sprint 2) an acceptable vertical slice? | Applied by default: the Sprint 1 example of theme 7 uses seeded accounts. To confirm with the TA. |
| Q-02 | Must the administrator create users in Sprint 1? | No. Enable/disable only; users are seeded. To confirm with the TA. |
| Q-03 | Is a single currency acceptable? | Applied by default (BR-15). |
| Q-04 | Do reports need file export? | No. On-screen reports only (FR-25). |

#### 8. Glossary

**Allocation line:** one part of a transaction total assigned to a target account. **Main account:** the Cash or Loan Taken
account used by a Payment, or the Cash account receiving a Receipt. **Minor unit:** satang (1 THB = 100 satang).
**Outstanding amount:** current debt on a Loan Taken account or current amount owed on a Loan Given account.

---

### D.2 Complete Feature Inventory (`docs/features.md`)
### Feature inventory - Personal Money and Expense Logging System

**Version:** v0.2 (Sprint 2 complete + F-14 Sprint 3 progress) - 2026-12-04

Features carry the IDs `F-xx`. `SR-xx` and `HR-xx` are named system responsibilities used for cross-cutting requirements.
Engineering contracts live in `docs/sprints/sprint-1/`, `docs/sprints/sprint-2/`, and `docs/sprints/sprint-3/`.

| ID | Feature / responsibility | Description | Requirements | Depends on | Sprint | Status |
|---|---|---|---|---|---|---|
| F-01 | Authentication, sessions and role-based access | Login/logout, current user, server-side session cookie, USER/ADMINISTRATOR role guard, ownership guard (foreign resources answer 404). | FR-01, FR-02, FR-03, FR-04, BR-10, BR-16, BR-17, BR-21, NFR-01, NFR-02, NFR-05 | - | 1 | Accepted (`v0.1.0-sprint1`) |
| F-02 | Administrator user management | Admin lists platform users and enables/disables accounts; admin has no access to any financial endpoint. | FR-05, FR-06, BR-16, BR-17, BR-18 | F-01 | 1 | Accepted (`v0.1.0-sprint1`) |
| F-03 | Seed data and account overview | Seeded demo users and accounts; overview of cash/bank balances, loans taken (credit-card debt) and money owed to the user. | FR-07, FR-08, BR-06, BR-10, BR-13, BR-14, BR-15, NFR-10 | F-01, SR-01, SR-02 | 1 | Accepted (`v0.1.0-sprint1`) |
| F-04 | Opening balance recording | Record a dated opening balance on a Cash, Loan Taken or Loan Given account (one per account in Sprint 1). | FR-11, BR-02, BR-12 | F-03, SR-01 | 1 | Accepted (`v0.1.1-sprint1-fix`) |
| F-05 | Receive money (income allocations) | Receipt into a cash/bank account allocated across one or more income accounts, with full validation. | FR-13, BR-01, BR-02, BR-03, BR-04, BR-09, BR-11, BR-19, NFR-03, NFR-07, NFR-10 | F-03, SR-01 | 1 | Accepted (`v0.1.1-sprint1-fix`) |
| F-06 | Payment / charge (expenses and loan-taken repayment) | Payment from a cash/bank/credit-card account allocated across expense accounts and/or repayment of a loan taken. | FR-14, FR-15, BR-01, BR-02, BR-03, BR-04, BR-07, BR-08, BR-09, BR-11, BR-19, NFR-03, NFR-07, NFR-10, NFR-13 | F-03, SR-01 | 1 | Accepted (`v0.1.1-sprint1-fix`) |
| F-07 | Transaction history and income/expense summary | Paginated newest-first history with allocation lines; income and expense totals for a period. | FR-21, FR-22, BR-05, BR-10, NFR-10, NFR-11 | F-05, F-06 | 1 | Accepted (`v0.1.1-sprint1-fix`) |
| SR-01 | Ledger engine (system responsibility) | Domain module that validates allocations, applies the balance-effect rules and derives balances; extended in Sprint 2 for void exclusion & concurrency (`NFR-13`). | BR-01, BR-02, BR-03, BR-05, BR-06, BR-07, BR-08, NFR-03, NFR-04, NFR-09, NFR-13 | - | 1 & 2 | Complete (`v0.2.0-sprint2`) |
| SR-02 | Platform baseline (system responsibility) | Configuration via environment variables, migrations and seed procedure, safe error handling, README and reproducible setup. | BR-15, NFR-06, NFR-07, NFR-08, NFR-12 | - | 1 | Accepted (`v0.1.0-sprint1`) |
| F-08 | Account management | Create, rename and archive accounts of the five types. | FR-09, FR-10, BR-13, BR-14 | F-03 | 2 | Complete (`S2-02`) |
| F-09 | Loans given: lend and receive repayment | Payment line to a Loan Given account; receipt line repaying a Loan Given account. | FR-16, FR-17 | F-05, F-06, F-08 | 2 | Complete (`S2-04`) |
| F-10 | Borrowing (new loan taken) | Receipt line allocated to a Loan Taken account, increasing the debt. | FR-18 | F-05, F-08 | 2 | Complete (`S2-05`) |
| F-11 | Transfers between cash/bank accounts | Payment line to another cash/bank account and receipt line from another cash/bank account. | FR-19 | F-05, F-06, F-08 | 2 | Complete (`S2-06`) |
| F-12 | Transaction corrections with audit trail | Correct a transaction by voiding it and recording a linked replacement; originals stay visible. | FR-20, BR-19 | F-07, F-09, F-10, F-11 | 2 | Complete (`S2-07`) |
| F-13 | Opening balance management | Edit an existing opening balance with audit history. | FR-12 | F-04, F-12 | 3 | Planned (Contract ready) |
| F-14 | Search and filter transactions | Filter history by date range, account, amount range and text. | FR-23 | F-07 | 3 | Implemented & Tested (`S2-08`) |
| F-15 | Favorites and duplication | Mark/unmark favorites, list favorites, duplicate into a new editable unsaved form. | FR-26, FR-27, FR-28, BR-20 | F-07 | 3 | Planned (Contract ready) |
| F-16 | Category spending summary | Spending per expense account for a period. | FR-24, NFR-11 | F-07 | 3 | Planned (Contract ready) |
| F-17 | Reports | Monthly income/expense/net and outstanding-loans reports. | FR-25 | F-07, F-16 | 3 | Planned (Contract ready) |
| HR-01 | Product hardening (system responsibility) | Performance, usability (UI states, responsive), failure handling and regression pass over the whole product. | NFR-10, NFR-11 | F-17 | 3 | Planned (Contract ready) |

#### Sprint 1 vertical slice

F-01 to F-07 together with SR-01 and SR-02 deliver the journey: log in as a user, record an opening balance, receive a salary,
charge a card with two expense lines, repay part of the card from the bank, then see balances, outstanding debt, the
income/expense summary and the history. A second user and the administrator are used to demonstrate access restrictions.

---

### D.3 Complete System-Level Software Design Specification (`docs/system-sds.md`)
### System-Level Software Design Specification (SDS)
#### Personal Money and Expense Logging System

**Course:** CPE 334 Software Engineering | Semester 1/2026  
**Document Version:** v2.0 (Sprint 2 Baseline) — 2026-12-04  
**Status:** Updated for Sprint 2 (`F-08`–`F-12`, `NFR-13`) and Sprint 3 progress (`F-14`)  
**Traceability:** Implements baseline requirements in `docs/srs.md` and aligns with `docs/decisions.md` (D-01 to D-27).

---

#### 1. System Architecture and Technology Stack

##### 1.1 Architecture Overview
The system is structured as a **Modular Monolith** containing three logical tiers:
1. **Presentation Layer (Client):** Single Page Application built with React and TypeScript, communicating over JSON HTTP with credentials (cookies).
2. **Application / API Layer (Server):** Node.js and Express with TypeScript, using layered routing, schema validation, session middleware, and an isolated **Ledger Domain Engine**.
3. **Persistence Layer (Database):** PostgreSQL 16 relational database managed through Prisma ORM (migrated in Lab 5 per D-26), using `prisma.$transaction` with deterministic `SELECT ... FOR UPDATE` row-level locks on `Account` rows for concurrent overdraft prevention (`NFR-13`).

```mermaid
graph TD
    subgraph Client ["Presentation Layer (Browser - React + TS)"]
        UI_Auth["Auth & Admin UI"]
        UI_Ledger["Overview, Transaction Forms & History UI"]
        UI_State["Shared UI State (Loading / Empty / Error)"]
    end

    subgraph API ["Application & API Layer (Node.js + Express + TS)"]
        Router["Express REST Router (/api/*)"]
        Validation["Input Validation (Zod Schemas)"]
        AuthMiddleware["Auth & RBAC Middleware (Session Guard)"]
        
        subgraph Domain ["Pure Domain Core"]
            LedgerEngine["Ledger Domain Engine (SR-01)\n(Satang Math, Allocation Matrix,\nBalance Derivation, Overdraft & Cap Rules)"]
        end
        
        Controllers["Service / Route Controllers"]
    end

    subgraph Persistence ["Persistence Layer (Prisma ORM)"]
        PrismaClient["Prisma Client"]
        DB[(Relational DB\nSQLite / PostgreSQL)]
    end

    Client -->|HTTPS + JSON + httpOnly Cookie| Router
    Router --> Validation
    Validation --> AuthMiddleware
    AuthMiddleware --> Controllers
    Controllers -->|Domain Invariants & Derivation| LedgerEngine
    Controllers --> PrismaClient
    PrismaClient --> DB
```

##### 1.2 Component Responsibilities and Layer Boundary Rules
To prevent business logic leakage into controllers or the UI (D-23):
- **Presentation Layer (React):** Handles view rendering, responsive layouts (360px minimum per NFR-10), client-side input masking, currency formatting (converting satang integers to decimal `฿X,XXX.XX` for display), and HTTP communication. The UI **never** determines balances or authorizes operations.
- **Routing & Validation Layer:** Parses parameters, validates schema contracts with Zod before domain logic executes, and maps domain results or exceptions to standardized HTTP responses.
- **Security Middleware:** Authenticates sessions from cryptographically signed `httpOnly` cookies, attaches the authenticated identity to request context, and enforces Role-Based Access Control (RBAC).
- **Ledger Domain Module (`src/domain/ledger`):** Pure TypeScript business logic containing **no database or HTTP dependencies**. Enforces all financial business rules:
  - Allocation line summation ([BR-01](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L143)).
  - Exact integer arithmetic in minor units (satang) ([BR-02](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L144), [NFR-04](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L172)).
  - Allowed allocation combinations by transaction kind ([BR-03](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L145), [BR-04](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L146)).
  - Balance derivation and balance-effect matrix ([BR-05](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L147), [BR-06](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L148), [D-07](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/decisions.md#L15), [D-09](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/decisions.md#L17)).
  - Cash overdraft prevention ([BR-07](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L149)).
  - Debt repayment capping ([BR-08](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L150)).
- **Persistence Layer (Prisma):** Executes database queries, enforces relational foreign-key integrity, and guarantees atomic writes using `$transaction` blocks ([NFR-03](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L171)).

---

#### 2. Major Data Model and Database Design

##### 2.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ Session : "has"
    User ||--o{ Account : "owns"
    User ||--o{ Transaction : "owns"
    Transaction ||--|{ AllocationLine : "contains"
    Account ||--o{ Transaction : "is main account for"
    Account ||--o{ AllocationLine : "is target account for"

    User {
        string id PK "cuid"
        string email UK "case-insensitive"
        string passwordHash "bcrypt cost 12"
        string displayName
        string role "USER | ADMINISTRATOR"
        boolean isActive "default true"
        datetime createdAt
        datetime updatedAt
    }

    Session {
        string id PK "cuid / secure token"
        string userId FK
        datetime expiresAt "absolute 8h"
        datetime createdAt
    }

    Account {
        string id PK "cuid"
        string userId FK
        string type "CASH | LOAN_TAKEN | LOAN_GIVEN | INCOME | EXPENSE"
        string subtype "WALLET | BANK | CREDIT_CARD | OTHER_LOAN | NONE"
        string name "User-unique"
        boolean isActive "default true"
        datetime createdAt
        datetime updatedAt
    }

    Transaction {
        string id PK "cuid"
        string userId FK
        string kind "OPENING_BALANCE | RECEIPT | PAYMENT"
        string mainAccountId FK
        int totalMinor "positive integer satang"
        string transactionDate "YYYY-MM-DD in Asia/Bangkok"
        string description
        datetime createdAt
        datetime voidedAt "nullable (F-12)"
        string replacedById FK "nullable unique self-ref (F-12)"
    }

    AllocationLine {
        string id PK "cuid"
        string transactionId FK
        string targetAccountId FK
        int amountMinor "positive integer satang"
        string memo
    }
```

##### 2.2 Entity Definitions and Field Specifications

###### `User`
- `id` (String, PK, CUID): Stable opaque identifier.
- `email` (String, Unique): Normalized lowercase email address.
- `passwordHash` (String): Stored bcrypt hash (cost factor 12). Plaintext passwords are never persisted ([NFR-02](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L170)).
- `displayName` (String): Human-friendly username.
- `role` (Enum: `USER`, `ADMINISTRATOR`): System access role ([D-05](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/decisions.md#L13)).
- `isActive` (Boolean, default `true`): Deactivation flag ([FR-06](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L115)).

###### `Session`
- `id` (String, PK, CUID / 256-bit secure hex string): Session identifier stored in signed cookie.
- `userId` (String, FK $\rightarrow$ `User.id`, Cascade Delete): Identifies the logged-in user.
- `expiresAt` (DateTime): Expiry timestamp set to 8 hours from creation ([D-04](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/decisions.md#L12), [NFR-05](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L173)).

###### `Account`
- `id` (String, PK, CUID).
- `userId` (String, FK $\rightarrow$ `User.id`, Cascade Delete): User who owns this account.
- `type` (Enum: `CASH`, `LOAN_TAKEN`, `LOAN_GIVEN`, `INCOME`, `EXPENSE`): Immutable account classification ([BR-13](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L155)).
- `subtype` (Enum: `WALLET`, `BANK`, `CREDIT_CARD`, `OTHER_LOAN`, `NONE`).
- `name` (String): Account label.
- `isActive` (Boolean, default `true`): Soft-archive flag.
- **Constraints:** Unique index on `(userId, lower(name))` enforcing case-insensitive name uniqueness per user ([BR-14](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L156)).

###### `Transaction`
- `id` (String, PK, CUID).
- `userId` (String, FK $\rightarrow$ `User.id`, Cascade Delete): Owner of the transaction.
- `kind` (Enum: `OPENING_BALANCE`, `RECEIPT`, `PAYMENT`).
- `mainAccountId` (String, FK $\rightarrow$ `Account.id`): Source account for payments, destination account for receipts, or target account for opening balance.
- `totalMinor` (Int): Total transaction sum in Thai satang ($1\text{ THB} = 100\text{ satang}$). Must be $> 0$ and $\le 1,000,000,000$ ([BR-02](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L144)).
- `transactionDate` (String / Date): Calendar date formatted `YYYY-MM-DD` in `Asia/Bangkok` timezone, $\le$ current date ([BR-09](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L151), [D-12](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/decisions.md#L20)).
- `description` (String, optional / empty string).
- `createdAt` (DateTime): Audit creation timestamp.

###### `AllocationLine`
- `id` (String, PK, CUID).
- `transactionId` (String, FK $\rightarrow$ `Transaction.id`, Cascade Delete): Parent transaction.
- `targetAccountId` (String, FK $\rightarrow$ `Account.id`): Target allocation account.
- `amountMinor` (Int): Allocation line amount in satang ($\ge 1$).
- `memo` (String, optional).
- **Constraints:** $\sum(\text{amountMinor}) = \text{Transaction.totalMinor}$ ([BR-01](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L143)).

##### 2.3 Balance Derivation Formula
Per Decision [D-07](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/decisions.md#L15), running balances are not stored in a mutable column in Sprint 1 to prevent ledger drift. A user's account balance at any point in time is computed dynamically using the balance-effect matrix ([D-09](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/decisions.md#L17), SRS 4.3):

$$\text{Cash Balance} = \sum(\text{Opening Balance}) + \sum(\text{Receipts into Cash}) - \sum(\text{Payments from Cash})$$

$$\text{Loan Taken Debt} = \sum(\text{Opening Balance}) + \sum(\text{Charges on Loan Taken}) - \sum(\text{Repayment lines targeting Loan Taken})$$

$$\text{Loan Given Receivable} = \sum(\text{Opening Balance}) + \sum(\text{Lending lines targeting Loan Given}) - \sum(\text{Repayment lines received from Loan Given})$$

$$\text{Income Total} = \sum(\text{Receipt allocation lines targeting Income})$$

$$\text{Expense Total} = \sum(\text{Payment allocation lines targeting Expense})$$

Internal money movements (transfers between cash accounts, loan borrowings, loan repayments, and opening balances) are mathematically isolated and strictly excluded from income and expense summaries ([BR-05](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L147)).

---

#### 3. UI, API, and Access Conventions

##### 3.1 Role-Based Access Control (RBAC) & Ownership Matrix

| Resource / Endpoint Scope | Anonymous | `USER` | `ADMINISTRATOR` |
|---|---|---|---|
| `POST /api/auth/login` | Allowed | Allowed | Allowed |
| `POST /api/auth/logout` | 401 Unauthorized | Allowed | Allowed |
| `GET /api/auth/me` | 401 Unauthorized | Allowed | Allowed |
| `GET /api/admin/users` | 401 Unauthorized | 403 Forbidden | Allowed |
| `PATCH /api/admin/users/:id/status` | 401 Unauthorized | 403 Forbidden | Allowed (cannot disable self/last admin) |
| `GET /api/accounts` | 401 Unauthorized | Allowed (own accounts only) | 403 Forbidden |
| `POST /api/transactions/*` | 401 Unauthorized | Allowed (own accounts only) | 403 Forbidden |
| `GET /api/transactions` | 401 Unauthorized | Allowed (own records only) | 403 Forbidden |
| `GET /api/summary/*` | 401 Unauthorized | Allowed (own records only) | 403 Forbidden |
| Access to foreign user records (`:id`) | 401 Unauthorized | **404 Not Found** (D-15) | 403 Forbidden |

##### 3.2 Authentication & Session Lifecycle
1. **Login (`POST /api/auth/login`):**
   - Validates email and password against stored bcrypt hash.
   - If user is inactive (`isActive === false`), returns `401 Unauthorized` with generic message `"Invalid credentials or account disabled"` (BR-21).
   - Generates a crypto-secure session identifier in the `Session` table with `expiresAt = now() + 8 hours`.
   - Sends cookie: `Set-Cookie: sid=<token>; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800`.
2. **Session Verification (`requireAuth` Middleware):**
   - Reads `sid` from signed cookie.
   - Queries `Session` joined with `User`.
   - Rejects with `401` if cookie is missing, session does not exist in DB, or `expiresAt < now()`.
   - Rejects with `401` and deletes session if the user has been deactivated (`isActive === false`).
   - Injects `req.user = { id, email, role, displayName }` into request context.
3. **Logout (`POST /api/auth/logout`):**
   - Deletes session row from database immediately.
   - Clears cookie on client with `Max-Age=0`.
4. **Account Disablement by Admin:**
   - When an administrator disables a user, all session rows matching `userId` are deleted, terminating active sessions immediately ([BR-17](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L159)).

##### 3.3 API Conventions & Error Envelope
All endpoints follow standard REST HTTP verbs and JSON serialization:
- **Success responses:** Return JSON with HTTP `200 OK` or `201 Created`.
- **Error responses:** Return standard error envelope with appropriate HTTP status code:
```json
{
  "error": {
    "code": "OVERDRAFT_DISALLOWED",
    "message": "Transaction rejected: Cash account balance cannot become negative.",
    "details": {
      "accountId": "cuid...",
      "currentBalanceMinor": 5000,
      "attemptedDeductionMinor": 10000
    }
  }
}
```

###### HTTP Status Codes
- `200 OK` / `201 Created`: Successful query or state creation.
- `400 Bad Request`: Schema validation error (e.g., malformed JSON, negative amount, missing required field).
- `401 Unauthorized`: Missing, expired, or invalid session cookie ([NFR-01](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L169)).
- `403 Forbidden`: Authenticated user lacks permission (e.g., user calling admin routes, or admin calling financial routes per [BR-16](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L158)).
- `404 Not Found`: Target resource does not exist **or belongs to another user** ([D-15](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/decisions.md#L23), [BR-10](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L152)).
- `422 Unprocessable Entity`: Syntactically valid request violates a domain business rule (e.g. allocation sum mismatch, overdraft, repayment exceeding debt).
- `500 Internal Server Error`: Unhandled failure; error handler masks internal stack traces, file paths, and database details ([NFR-08](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L176)).

##### 3.4 Presentation Conventions (UI Design System)
All UI screens adhere to the following shared UX patterns ([NFR-10](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L178)):
1. **Four Fundamental States on Every View:**
   - **Loading State:** Skeleton placeholders or subtle spinner during asynchronous fetches.
   - **Empty State:** Clear informational prompt (e.g., *"No transactions recorded yet. Record your first receipt or payment above."*).
   - **Error State:** Human-readable alert banner with retry action; never raw error objects.
   - **Data State:** Interactive, high-contrast display with mobile breakpoint support down to 360px viewport width.
2. **Currency Display:** Monetary numbers are formatted with standard comma delimiters and two decimal places (`฿12,450.50`). Forms accept decimal inputs and convert to exact integer satang on submission.
3. **Allocation Form Dynamic UX:** Real-time feedback calculating the running allocation sum vs total amount, highlighting differences before submission to prevent user frustration.

---

#### 4. Configuration, Environment, and Deployment Design

##### 4.1 Environment Configuration ([NFR-12](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L180))
All configuration is externalized in `.env.example`:
```ini
### Server
PORT=3000
NODE_ENV=development

### Database
DATABASE_URL="file:./dev.db"

### Security & Sessions
SESSION_SECRET="change-this-to-a-secure-random-string-in-production"

### Synthetic Seed
SEED_PASSWORD="ChangeMeInLocalTesting123!"
```
*Rule:* No real credentials, production secrets, or private keys are ever committed into Git.

##### 4.2 Seed and Setup Reproducibility ([NFR-06](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L174))
A fresh checkout must configure, migrate, seed, and run in 5 documented commands:
```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init
npm run seed
npm test
```

##### 4.3 Containerization & Cloud Deployment Architecture (Lab 5 Ready)
- The application will be packaged using a multi-stage `Dockerfile`:
  - Stage 1: Build TypeScript backend and React frontend bundle.
  - Stage 2: Minimal Node.js Alpine runtime image serving the Express API and static frontend assets.
- Data persistence is designed to survive restarts and redeployments ([NFR-07](file:///c:/Users/aricl/OneDrive/Bureau/KMUTT_classes/swe/project/group_project_ari_mathys/docs/srs.md#L175)):
  - Local / Sprint 1: SQLite database file mounted on disk or durable local volume.
  - Lab 5 (GCP): Cloud Run with Cloud SQL (PostgreSQL) or mounted persistent storage, managed via the same portable Prisma migration set.

---

### D.4 Complete Requirements & Test Traceability Matrix (`docs/traceability.md`)
### Requirements Traceability Matrix

**Version:** v0.2 (Sprint 2 Completion & Sprint 3 Progress) — 2026-12-04  
This matrix maps every baseline FR, BR, and NFR from `docs/srs.md` through:
`Requirement -> Feature/Responsibility -> Sprint -> AC / NFR Verification -> Planned Test -> Actual File / Test -> Result & Version`.

#### Status Legend
- **Passed (`<version>`):** Implemented and verified by executed, passing automated tests in CI.
- **Planned (Sprint 3 by 13 Dec):** Contract/AC/STS written in `docs/sprints/sprint-3/`; implementation and test execution scheduled for Sprint 3.

---

#### 1. Functional Requirements (FR)

| Req ID | Requirement | Feature | Sprint | AC / Verification | Planned Test | Actual File & Test ID | Result & Version |
|---|---|---|---|---|---|---|---|
| FR-01 | Login with email/password & httpOnly session cookie | F-01 | 1 | AC-F01-01 | TEST-F01-01 | `tests/auth/auth.test.ts` (`TEST-F01-01`) | Passed (`v0.1.0-sprint1`) |
| FR-02 | Server-side logout revoking session | F-01 | 1 | AC-F01-06 | TEST-F01-06 | `tests/auth/auth.test.ts` (`TEST-F01-06`) | Passed (`v0.1.0-sprint1`) |
| FR-03 | Retrieve current identity | F-01 | 1 | AC-F01-05 | TEST-F01-05 | `tests/auth/auth.test.ts` (`TEST-F01-05`) | Passed (`v0.1.0-sprint1`) |
| FR-04 | Role & session-based backend authorization | F-01 | 1 | AC-F01-08, AC-F01-09 | TEST-F01-08, TEST-F01-09 | `tests/auth/auth.test.ts` (`TEST-F01-08`, `TEST-F01-09`) | Passed (`v0.1.0-sprint1`) |
| FR-05 | Admin lists users without financial data | F-02 | 1 | AC-F02-01 | TEST-F02-01 | `tests/admin/admin.test.ts` (`TEST-F02-01`) | Passed (`v0.1.0-sprint1`) |
| FR-06 | Admin enables/disables user accounts | F-02 | 1 | AC-F02-03, AC-F02-04 | TEST-F02-03, TEST-F02-04 | `tests/admin/admin.test.ts` (`TEST-F02-03`, `TEST-F02-04`) | Passed (`v0.1.0-sprint1`) |
| FR-07 | View cash/bank accounts with balances | F-03 | 1 | AC-F03-01, AC-F03-02 | TEST-F03-01, TEST-F03-02 | `tests/accounts/accounts.test.ts` (`TEST-F03-01`, `TEST-F03-02`) | Passed (`v0.1.0-sprint1`) |
| FR-08 | View loans taken & loans given | F-03 | 1 | AC-F03-03 | TEST-F03-03 | `tests/accounts/accounts.test.ts` (`TEST-F03-03`) | Passed (`v0.1.0-sprint1`) |
| FR-09 | Create account across 5 types & subtypes | F-08 | 2 | AC-F08-01..03 | TEST-F08-01..03 | `tests/accounts/accountManagement.test.ts` (`TEST-F08-01..03`) | Passed (`v0.2.0-sprint2`) |
| FR-10 | Rename or archive account (archived blocked in new tx) | F-08 | 2 | AC-F08-04..06 | TEST-F08-04..06 | `tests/accounts/accountManagement.test.ts` (`TEST-F08-04..06`) | Passed (`v0.2.0-sprint2`) |
| FR-11 | Record dated opening balance | F-04 | 1 | AC-F04-01 | TEST-F04-01 | `tests/transactions/openingBalance.test.ts` (`TEST-F04-01`) | Passed (`v0.1.1-sprint1-fix`) |
| FR-12 | Modify existing opening balance with audit history | F-13 | 3 | AC-F13-01..03 | TEST-F13-01..03 | *Not yet implemented* (`docs/sprints/sprint-3/f-13-opening-balance-management.md`) | **Planned (Sprint 3 by 13 Dec)** |
| FR-13 | Receive money with income allocations | F-05 | 1 | AC-F05-01, AC-F05-02 | TEST-F05-01, TEST-F05-02 | `tests/transactions/receipt.test.ts` (`TEST-F05-01`, `TEST-F05-02`) | Passed (`v0.1.1-sprint1-fix`) |
| FR-14 | Payment/charge with expense allocations | F-06 | 1 | AC-F06-01 | TEST-F06-01 | `tests/transactions/payment.test.ts` (`TEST-F06-01`) | Passed (`v0.1.1-sprint1-fix`) |
| FR-15 | Allocate payment to repay loan taken | F-06 | 1 | AC-F06-02 | TEST-F06-02 | `tests/transactions/payment.test.ts` (`TEST-F06-02`) | Passed (`v0.1.1-sprint1-fix`) |
| FR-16 | Allocate payment to new loan given | F-09 | 2 | AC-F09-01 | TEST-F09-01 | `tests/transactions/loansGiven.test.ts` (`TEST-F09-01`) | Passed (`v0.2.0-sprint2`) |
| FR-17 | Allocate receipt to loan given repayment | F-09 | 2 | AC-F09-02, AC-F09-03 | TEST-F09-02, TEST-F09-03 | `tests/transactions/loansGiven.test.ts` (`TEST-F09-02`, `TEST-F09-03`) | Passed (`v0.2.0-sprint2`) |
| FR-18 | Allocate receipt to new borrowing (loan taken) | F-10 | 2 | AC-F10-01..03 | TEST-F10-01..03 | `tests/transactions/borrowing.test.ts` (`TEST-F10-01..03`) | Passed (`v0.2.0-sprint2`) |
| FR-19 | Transfer money between cash/bank accounts | F-11 | 2 | AC-F11-01..04 | TEST-F11-01..04 | `tests/transactions/transfers.test.ts` (`TEST-F11-01..04`) | Passed (`v0.2.0-sprint2`) |
| FR-20 | Correct transaction with void/replace audit trail | F-12 | 2 | AC-F12-01..05 | TEST-F12-01..05 | `tests/transactions/corrections.test.ts` (`TEST-F12-01..05`, `TEST-F12-UI`) | Passed (`v0.2.0-sprint2`) |
| FR-21 | View paginated newest-first history with lines | F-07 | 1 | AC-F07-01, AC-F07-02 | TEST-F07-01, TEST-F07-02 | `tests/transactions/historyAndSummary.test.ts` (`TEST-F07-01`, `TEST-F07-02`) | Passed (`v0.1.1-sprint1-fix`) |
| FR-22 | View total income & expenses for a period | F-07 | 1 | AC-F07-03..05 | TEST-F07-03..05 | `tests/transactions/historyAndSummary.test.ts` + `tests/regression/def75_summary_date_range_error.test.ts` | Passed (`v0.1.1-sprint1-fix`) |
| FR-23 | Search & filter transactions (date, account, amount, text) | F-14 | 3 | AC-F14-01..04 | TEST-F14-01..04 | `tests/transactions/searchFilter.test.ts` | Passed (`v0.2.0-sprint2` Sprint 3 progress) |
| FR-24 | View spending per expense category for a period | F-16 | 3 | AC-F16-01..03 | TEST-F16-01..03 | *Not yet implemented* (`docs/sprints/sprint-3/f-16-category-spending.md`) | **Planned (Sprint 3 by 13 Dec)** |
| FR-25 | View reports (monthly income/expense/net & loans) | F-17 | 3 | AC-F17-01..03 | TEST-F17-01..03 | *Not yet implemented* (`docs/sprints/sprint-3/f-17-reports.md`) | **Planned (Sprint 3 by 13 Dec)** |
| FR-26 | Mark and unmark favorite transaction | F-15 | 3 | AC-F15-01 | TEST-F15-01 | *Not yet implemented* (`docs/sprints/sprint-3/f-15-favorites-duplication.md`) | **Planned (Sprint 3 by 13 Dec)** |
| FR-27 | List favorite transactions | F-15 | 3 | AC-F15-01 | TEST-F15-01 | *Not yet implemented* (`docs/sprints/sprint-3/f-15-favorites-duplication.md`) | **Planned (Sprint 3 by 13 Dec)** |
| FR-28 | Duplicate transaction into unsaved editable form | F-15 | 3 | AC-F15-02 | TEST-F15-02 | *Not yet implemented* (`docs/sprints/sprint-3/f-15-favorites-duplication.md`) | **Planned (Sprint 3 by 13 Dec)** |

---

#### 2. Business Rules (BR)

| Rule ID | Rule | Feature(s) | Sprint | Planned Test | Actual File & Test ID | Result & Version |
|---|---|---|---|---|---|---|
| BR-01 | >= 1 line; line sum equals total | F-05, F-06, SR-01 | 1 | TEST-SR01-01, TEST-SR01-02 | `tests/domain/ledger.test.ts`, `receipt.test.ts`, `payment.test.ts` | Passed (`v0.1.0-sprint1`) |
| BR-02 | Positive integer minor units; max 1,000,000,000 | F-04..06, SR-01 | 1 | TEST-SR01-03, TEST-SR01-04 | `tests/domain/ledger.test.ts`, `openingBalance.test.ts` | Passed (`v0.1.0-sprint1`) |
| BR-03 | Allowed target matrix per form kind | F-05..11, SR-01 | 1 & 2 | TEST-SR01-06, TEST-F09..F11 | `tests/domain/ledger.test.ts`, `loansGiven.test.ts`, `borrowing.test.ts`, `transfers.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-04 | Target account cannot equal main account | F-05, F-06, F-11, SR-01 | 1 & 2 | TEST-SR01-05, TEST-F11-03 | `tests/domain/ledger.test.ts`, `transfers.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-05 | Only Income/Expense lines count as income/expense | F-07, F-09..11, SR-01 | 1 & 2 | TEST-SR01-09, TEST-F09..F11 | `tests/domain/ledger.test.ts`, `loansGiven.test.ts`, `borrowing.test.ts`, `transfers.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-06 | Balances derived from non-voided transactions | F-03, F-12, SR-01 | 1 & 2 | TEST-SR01-01, TEST-SR01-S2-01, TEST-F12-01 | `tests/domain/ledger.test.ts`, `corrections.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-07 | Cash balance cannot become negative | F-06, F-09, F-11, F-12, SR-01 | 1 & 2 | TEST-SR01-07, TEST-F11-04, TEST-F12-04 | `tests/domain/ledger.test.ts`, `transfers.test.ts`, `corrections.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-08 | Loan repayment cannot exceed debt/owed | F-06, F-09, SR-01 | 1 & 2 | TEST-SR01-08, TEST-F09-03 | `tests/domain/ledger.test.ts`, `loansGiven.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-09 | Valid calendar date (Asia/Bangkok), not future | F-04..12 | 1 | TEST-F05-04, def73, def76 | `tests/regression/def73_invalid_calendar_date.test.ts`, `openingBalance.test.ts` | Passed (`v0.1.1-sprint1-fix`) |
| BR-10 | Strict user isolation (404 on foreign resource) | F-01..14 | 1 & 2 | TEST-F01-10, TEST-F08-07, TEST-F09-04, TEST-F12-05 | `auth.test.ts`, `accountManagement.test.ts`, `loansGiven.test.ts`, `corrections.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-11 | Referenced accounts belong to owner and are active | F-05..12 | 1 & 2 | TEST-F05-05, TEST-F08-06, TEST-F10-03 | `receipt.test.ts`, `accountManagement.test.ts`, `borrowing.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-12 | Opening balance on Cash/Loans, <= 1 active | F-04 | 1 | TEST-F04-01..03 | `tests/transactions/openingBalance.test.ts` | Passed (`v0.1.0-sprint1`) |
| BR-13 | Account type fixed at creation | F-03, F-08 | 1 & 2 | TEST-F08-05 | `tests/accounts/accountManagement.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-14 | Account names unique per user (case-insensitive) | F-03, F-08 | 1 & 2 | TEST-F08-02 | `tests/accounts/accountManagement.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-15 | Single currency (THB satang) | F-03, SR-02 | 1 | TEST-SR01-01 | `tests/domain/ledger.test.ts` | Passed (`v0.1.0-sprint1`) |
| BR-16 | Admin holds no financial accounts / 403 on financial routes | F-01, F-02 | 1 | TEST-F01-09, TEST-F02-08 | `tests/auth/auth.test.ts`, `tests/admin/admin.test.ts`, `sprint1_continuity.test.ts` | Passed (`v0.1.0-sprint1`) |
| BR-17 | Disabled user blocked from login & sessions revoked | F-01, F-02 | 1 | TEST-F01-04, TEST-F02-04 | `tests/auth/auth.test.ts`, `tests/admin/admin.test.ts` | Passed (`v0.1.0-sprint1`) |
| BR-18 | Admin cannot disable self or last active admin | F-02 | 1 | TEST-F02-05, TEST-F02-06 | `tests/admin/admin.test.ts` | Passed (`v0.1.0-sprint1`) |
| BR-19 | Sprint 2 corrections keep original & link replacement | F-12 | 2 | TEST-F12-01..03 | `tests/transactions/corrections.test.ts` | Passed (`v0.2.0-sprint2`) |
| BR-20 | Favorites private; duplication creates unsaved draft | F-15 | 3 | TEST-F15-01..03 | *Not yet implemented* (`docs/sprints/sprint-3/f-15-favorites-duplication.md`) | **Planned (Sprint 3 by 13 Dec)** |
| BR-21 | Generic login failure message | F-01 | 1 | TEST-F01-02, TEST-F01-03 | `tests/auth/auth.test.ts` | Passed (`v0.1.0-sprint1`) |

---

#### 3. Non-Functional Requirements (NFR)

| NFR ID | Requirement | Sprint | Verification Method | Actual File / Measurement | Result & Version |
|---|---|---|---|---|---|
| NFR-01 | Protected endpoints return 401 when unauthenticated | 1 | API tests across protected routes | `tests/auth/auth.test.ts` (`TEST-F01-08`) | Passed (`v0.1.0-sprint1`) |
| NFR-02 | Passwords hashed with bcrypt cost 12 | 1 | Integration check on stored hash | `tests/platform/seed.test.ts` (`TEST-SR02-03`) | Passed (`v0.1.0-sprint1`) |
| NFR-03 | Atomic transaction writes / full rollback on failure | 1 & 2 | Integration rollback checks | `tests/transactions/receipt.test.ts`, `payment.test.ts`, `corrections.test.ts` | Passed (`v0.2.0-sprint2`) |
| NFR-04 | Exact integer satang arithmetic | 1 | Ledger unit tests | `tests/domain/ledger.test.ts` (`TEST-SR01-03`, `TEST-SR01-04`) | Passed (`v0.1.0-sprint1`) |
| NFR-05 | 8-hour session expiry & immediate logout invalidation | 1 | API session tests | `tests/auth/auth.test.ts` (`TEST-F01-06`, `TEST-F01-07`) | Passed (`v0.1.0-sprint1`) |
| NFR-06 | Clean checkout install/migrate/seed/run/test in <= 5 cmds | 1 | README verification & CI | `.github/workflows/ci-docker.yml` | Passed (`v0.1.0-sprint1`) |
| NFR-07 | Data survives restart & Cloud Run redeployment | 1 & L5 | Persistence test & Cloud Run check | `tests/platform/persistence.test.ts` + Lab 5 Cloud SQL check | Passed (`v0.1.0-sprint1`) |
| NFR-08 | Safe error envelopes (no stack traces/SQL) | 1 | API error envelope tests | `tests/platform/errorEnvelope.test.ts` | Passed (`v0.1.0-sprint1`) |
| NFR-09 | Ledger domain module >= 80% line coverage | 1 | Vitest coverage report | `tests/domain/ledger.test.ts` (23/23 passing) | Passed (`v0.1.0-sprint1`) |
| NFR-10 | Validation, loading, empty, error states & 360px layout | 1 & 3 | UI checks on S1 screens; full pass in S3 | S1 screens verified (`v0.1.1-sprint1-fix`); full S2/S3 pass **Planned (Sprint 3 by 13 Dec)** | Partial (`S1 Passed; S2/S3 Planned`) |
| NFR-11 | History & summary p95 <= 500 ms at 5,000 transactions | 3 | Benchmark script (`TEST-HR01-01`) | *Not yet executed* (`docs/sprints/sprint-3/hr-01-hardening.md`) | **Planned (Sprint 3 by 13 Dec)** |
| NFR-12 | Env-only config, no committed secrets | 1 | `.env.example` & repo review | `.env.example` & CI | Passed (`v0.1.0-sprint1`) |
| NFR-13 | Two concurrent payments cannot overdraw Cash | 2 | Concurrency integration test | `tests/transactions/concurrency.test.ts` (`TEST-NFR13-01`) | Passed (`v0.2.0-sprint2`) |

---

#### 4. Explicit Coverage Gaps & Remaining Plan (By 13 December 2026)

| Feature / Defect | Current Status | Remaining Action | Owner & Target |
|---|---|---|---|
| **F-13** (`FR-12`) | Contract ready (`docs/sprints/sprint-3/f-13-opening-balance-management.md`); `POST /api/transactions/:id/correct` backend already supports `OPENING_BALANCE` | Add dedicated `F-13` tests (`TEST-F13-01..03`) and "Edit Opening Balance" UI modal trigger | Ari (`ciiraak`); 2026-12-08 |
| **F-15** (`FR-26..28`, `BR-20`) | Contract ready (`docs/sprints/sprint-3/f-15-favorites-duplication.md`) | Add `isFavorite` migration, `/favorite` & `/duplicate` endpoints, UI controls, and `TEST-F15-01..03` | Mathys (`Matos07`); 2026-12-09 |
| **F-16** (`FR-24`) | Contract ready (`docs/sprints/sprint-3/f-16-category-spending.md`) | Implement `GET /api/summary/categories`, UI panel, and `TEST-F16-01..03` | Ari (`ciiraak`); 2026-12-10 |
| **F-17** (`FR-25`) | Contract ready (`docs/sprints/sprint-3/f-17-reports.md`) | Implement `/api/reports/monthly` & `/api/reports/loans`, UI tables, and `TEST-F17-01..03` | Mathys (`Matos07`); 2026-12-11 |
| **HR-01** (`NFR-10`, `NFR-11`) | Contract ready (`docs/sprints/sprint-3/hr-01-hardening.md`) | Run 5,000-tx p95 benchmark (`TEST-HR01-01`), full 360px UI audit (`TEST-HR01-02`), final regression, UAT re-test, video, and `v1.0.0` release | Ari & Mathys (Pair); 2026-12-13 |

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
- **GCP Cloud Run Status:** Prior Sprint 1 deployment (https://sc3de6abc-4d7hbszvwq-as.a.run.app) is currently unreachable at the database layer (`GET /api/ready` returns `{"status":"error","db":"disconnected"}`) because the course GCP project `cpe-se-course-2026` (`670075229477`) experienced a billing interruption that suspended the Cloud SQL instance (`sc3de6abc-migrate` fails to connect). We reported this to the TA and followed their guidance to complete and verify all work locally.
- **Local Container Deployment (`v0.2.0-sprint2`, `7ccf91d`):** `docker-compose.yml` starts PostgreSQL 16, waits until healthy, runs `npx prisma migrate deploy && npm run seed && node dist/server.js`, and serves the full integrated application on `http://localhost:3000`.

### E.3 Setup & Reproduction Summary
- **Dependencies:** Node.js 24, Docker Desktop (or PostgreSQL 16).
- **Environment Variables (`.env.example`, no real secrets):** `PORT=3000`, `NODE_ENV=development`, `DATABASE_URL="postgresql://moneylogger:moneylogger_secret@localhost:5432/moneylogger?schema=public"`, `SESSION_SECRET`, `SEED_PASSWORD`.
- **1-Command Local Docker Run:** `docker compose up --build` → open `http://localhost:3000`.
- **Local Test Run (with Postgres running):** `docker compose up -d postgres && npx prisma migrate deploy && npm run seed && npm test`.
- **Synthetic Demo Accounts (password from `SEED_PASSWORD`):** `demo.user1@example.test` (`USER`), `demo.user2@example.test` (`USER`), `demo.admin@example.test` (`ADMINISTRATOR`).

### E.4 Submission Checklist
- [x] Every required part (A–E) and page-based navigation table included.
- [x] Full engineering contracts, SRS, feature inventory, system SDS, traceability matrix, and completion/status tables included directly in the PDF.
- [x] Incomplete/planned Sprint 3 work (`F-13`, `F-15`–`F-17`, `HR-01`) and GCP Cloud SQL status disclosed honestly.
- [x] Assessed commit (`7ccf91d`), tag (`v0.2.0-sprint2`), and CI run (`48485101254`) identified.
- [x] Submitted release is on `main`, reproducible locally via `docker compose up --build`.
