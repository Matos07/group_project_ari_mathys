# Part B/E — Sprint 2 Feature Completion Table & Release Readiness Review

**Issue:** `#97` (`S2-11`)  
**Target Release:** `v0.2.0-sprint2` (`sprint-2-staging` -> `main`)  
**Date:** 2026-12-04  

---

## 1. Sprint 2 Feature Completion Table (Deliverable 2 Part B)

| Feature | AC Covered | Implementation | Executed Verification | Result | Accepted Release |
|---|---|---|---|---|---|
| **F-08** Account Management | `AC-F08-01..07` | `src/routes/accounts.ts`, `src/routes/transactions.ts` (archived guard), `src/views/overviewHtml.ts` | `tests/accounts/accountManagement.test.ts` (`TEST-F08-01..07`) | **Pass** (CI) | `v0.2.0-sprint2` (PR `#100`) |
| **SR-01 / NFR-13** Ledger & Concurrency | `AC-SR01-S2-01..02`, `AC-NFR13-01` | `src/domain/ledger/index.ts`, `src/routes/transactions.ts` (`FOR UPDATE` row locks) | `tests/domain/ledger.test.ts` (23/23) + `tests/transactions/concurrency.test.ts` | **Pass** (CI) | `v0.2.0-sprint2` (PR `#101`) |
| **F-09** Loans Given (Lend & Repay) | `AC-F09-01..04` | `src/domain/ledger/index.ts`, `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/transactions/loansGiven.test.ts` (`TEST-F09-UI`, `TEST-F09-01..04`) | **Pass** (CI) | `v0.2.0-sprint2` (PR `#102`) |
| **F-10** Borrowing (New Loan Taken) | `AC-F10-01..03` | `src/domain/ledger/index.ts`, `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/transactions/borrowing.test.ts` (`TEST-F10-01..03`) | **Pass** (CI) | `v0.2.0-sprint2` (PR `#103`) |
| **F-11** Cash/Bank Transfers | `AC-F11-01..04` | `src/domain/ledger/index.ts`, `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/transactions/transfers.test.ts` (`TEST-F11-01..04`) | **Pass** (CI) | `v0.2.0-sprint2` (PR `#104`) |
| **F-12** Transaction Corrections | `AC-F12-01..05` | `prisma/schema.prisma` + migration `20261204214000_transaction_corrections`, `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/transactions/corrections.test.ts` (`TEST-F12-UI`, `TEST-F12-01..05`) | **Pass** (CI) | `v0.2.0-sprint2` (PR `#105`) |
| **F-14** Search & Filter *(Sprint 3 progress)* | `AC-F14-01..04` | `src/routes/transactions.ts`, `src/views/overviewHtml.ts` | `tests/transactions/searchFilter.test.ts` (`TEST-F14-01..04`) | **Pass** (CI) | `v0.2.0-sprint2` (PR `#106`) |

---

## 2. Release Readiness & 13 December Completion Plan

- **Database Migration:** `prisma/migrations/20261204214000_transaction_corrections/migration.sql` adds `voidedAt` and `replacedById` safely (`NULL`-able, backward-compatible with existing Sprint 1 rows); `deploy/release.sh` executes `npx prisma migrate deploy` via `moneylogger-migrate` before updating the Cloud Run revision.
- **Regression & Continuity:** Sprint 1 continuity (`CONT-S1-01`), Lab 6 defect fixes (`#73`–`#76`), and all Sprint 2 + `F-14` suites run together in CI against PostgreSQL 16.
- **Dated Plan to 13 December 2026:**
  - **2026-12-08:** `F-13` Opening balance management (`Ari`)
  - **2026-12-09:** `F-15` Favorites & duplication (`Mathys`)
  - **2026-12-10:** `F-16` Category spending summary (`Ari`)
  - **2026-12-11:** `F-17` Monthly & outstanding-loans reports (`Mathys`)
  - **2026-12-12 – 2026-12-13:** `HR-01` (`NFR-11` 5,000-tx benchmark, `NFR-10` 360px audit), full regression, UAT re-test, demo video, and `v1.0.0` release.
