# Part A — Sprint 1 Continuity Verification & Change/Defect Register

**Sprint:** 2 (Deliverable 2)  
**Issue:** `#95` (`S2-09`)  
**Date:** 2026-12-04  

---

## 1. Accepted Sprint 1 Baseline & Continuity Evidence

- **Initial Sprint 1 + Lab 5 Release Tag:** `v0.1.0-sprint1` (`5398affee8fdbd47302f97ea2fbed41198aaf1dd` on `main`, PR `#47`, deployed to Cloud Run revision `sc3de6abc-00006-c8g`).
- **Corrected Sprint 1 Release Tag (Post-Lab 6 UAT):** `v0.1.1-sprint1-fix` (`ab578532cfece93d56f710c6548a1349ed5975b4` on `main`, PR `#83`, `deploy.yml` verified).
- **Continuity Verification on Sprint 2 Candidate:**
  - Automated end-to-end continuity test [`tests/regression/sprint1_continuity.test.ts`](../../../tests/regression/sprint1_continuity.test.ts) (`CONT-S1-01`) executes the full SRS 4.4 worked example (opening balance 50,000 THB, salary receipt 30,000 THB, multi-line card charge 1,200 THB, partial card repayment 700 THB -> Bank 79,300 THB, Card debt 500 THB, Income 30,000 THB, Expense 1,200 THB) plus core rejections (`BR-01`, `BR-07`, `BR-08`, `BR-10`, `BR-16`).
  - All existing Sprint 1 test suites (`auth`, `admin`, `accounts`, `transactions`, `platform`, `regression`) continue to run and pass in CI on the Sprint 2 candidate.

---

## 2. Change & Defect Register (Labs 5–7 Findings)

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

## 3. Approved Baseline Revisions & Rationale

1. **Database Engine (`D-26`):** Switched Prisma datasource from SQLite to PostgreSQL 16 (`v0.1.0-sprint1`) to support Cloud SQL persistence (`NFR-07`) and row-level `SELECT ... FOR UPDATE` locking (`NFR-13`) in Sprint 2.
2. **Transaction Audit Fields (`D-27`):** Added nullable `voidedAt` and unique `replacedById` self-relation on `Transaction` (`migration 20261204214000_transaction_corrections`) to implement `F-12` / `BR-19` without mutating or deleting historical records.
3. **Sprint 3 Working Progress Selection:** Selected `F-14` (Search & Filter Transactions, `FR-23`) as the meaningful Sprint 3 workflow implemented and tested in Deliverable 2 (`S2-08`, PR `#106`), while keeping `F-13`, `F-15`, `F-16`, `F-17`, and `HR-01` under full Sprint 3 contracts for completion by 13 December.
