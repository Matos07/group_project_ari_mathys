# Engineering Contract: F-17 Reports (Monthly Income/Expense/Net & Outstanding Loans)

**Feature ID:** `F-17` | **Sprint:** Sprint 3 | **Linked Requirements:** FR-25, BR-05, BR-06, BR-10  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

## 1. Feature SDS & Workflow
- Provides on-screen reports (no file export per Q-04):
  1. **Monthly Income / Expense / Net Report (`GET /api/reports/monthly?year=YYYY`):** 12 monthly buckets (`YYYY-01`..`YYYY-12`) with `incomeMinor`, `expenseMinor`, and `netMinor` from non-voided transactions (BR-05).
  2. **Outstanding Loans Report (`GET /api/reports/loans`):** Lists all `LOAN_TAKEN` accounts (current debt) and `LOAN_GIVEN` accounts (current amount owed) with totals (BR-06).
- **Data / Prisma:** No schema change required.
- **UI:** "Reports" section/tab on the Overview dashboard displaying both tables.

## 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F17-01** | Monthly report aggregates correctly | `200 OK`; returns monthly `incomeMinor`, `expenseMinor`, `netMinor` excluding transfers/loans/voided. |
| **AC-F17-02** | Outstanding loans report | `200 OK`; lists all `LOAN_TAKEN` and `LOAN_GIVEN` balances matching derived balances. |
| **AC-F17-03** | Role & user isolation | Only `req.user.id` data returned (BR-10); Admin gets `403` (BR-16); unauth gets `401`. |

## 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F17-01** | AC-F17-01 | API/DB Integration | Seed transactions across 2 months + transfer, call `GET /api/reports/monthly?year=2026`. | Status `200`; monthly buckets match exact income/expense/net. |
| **TEST-F17-02** | AC-F17-02 | API/DB Integration | Create borrowing + lending + repayment, call `GET /api/reports/loans`. | Status `200`; `loansTaken` and `loansGiven` totals match `GET /api/accounts`. |
| **TEST-F17-03** | AC-F17-03 | API Integration | Admin & unauth calls to `/api/reports/*`. | `403` and `401`. |

## 4. Definition of Done
- Monthly and Loans reports endpoints and UI tables implemented; `TEST-F17-01..03` passing.
