# Requirements Traceability Matrix

**Version:** v0.2 (Sprint 2 Completion & Sprint 3 Progress) — 2026-12-04  
This matrix maps every baseline FR, BR, and NFR from `docs/srs.md` through:
`Requirement -> Feature/Responsibility -> Sprint -> AC / NFR Verification -> Planned Test -> Actual File / Test -> Result & Version`.

## Status Legend
- **Passed (`<version>`):** Implemented and verified by executed, passing automated tests in CI.
- **Planned (Sprint 3 by 13 Dec):** Contract/AC/STS written in `docs/sprints/sprint-3/`; implementation and test execution scheduled for Sprint 3.

---

## 1. Functional Requirements (FR)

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

## 2. Business Rules (BR)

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

## 3. Non-Functional Requirements (NFR)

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

## 4. Explicit Coverage Gaps & Remaining Plan (By 13 December 2026)

| Feature / Defect | Current Status | Remaining Action | Owner & Target |
|---|---|---|---|
| **F-13** (`FR-12`) | Contract ready (`docs/sprints/sprint-3/f-13-opening-balance-management.md`); `POST /api/transactions/:id/correct` backend already supports `OPENING_BALANCE` | Add dedicated `F-13` tests (`TEST-F13-01..03`) and "Edit Opening Balance" UI modal trigger | Ari (`ciiraak`); 2026-12-08 |
| **F-15** (`FR-26..28`, `BR-20`) | Contract ready (`docs/sprints/sprint-3/f-15-favorites-duplication.md`) | Add `isFavorite` migration, `/favorite` & `/duplicate` endpoints, UI controls, and `TEST-F15-01..03` | Mathys (`Matos07`); 2026-12-09 |
| **F-16** (`FR-24`) | Contract ready (`docs/sprints/sprint-3/f-16-category-spending.md`) | Implement `GET /api/summary/categories`, UI panel, and `TEST-F16-01..03` | Ari (`ciiraak`); 2026-12-10 |
| **F-17** (`FR-25`) | Contract ready (`docs/sprints/sprint-3/f-17-reports.md`) | Implement `/api/reports/monthly` & `/api/reports/loans`, UI tables, and `TEST-F17-01..03` | Mathys (`Matos07`); 2026-12-11 |
| **HR-01** (`NFR-10`, `NFR-11`) | Contract ready (`docs/sprints/sprint-3/hr-01-hardening.md`) | Run 5,000-tx p95 benchmark (`TEST-HR01-01`), full 360px UI audit (`TEST-HR01-02`), final regression, UAT re-test, video, and `v1.0.0` release | Ari & Mathys (Pair); 2026-12-13 |
