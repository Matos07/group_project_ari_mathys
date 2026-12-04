# Engineering Contract: F-10 Borrowing (New Loan Taken)

**Feature ID:** `F-10`  
**Feature Name:** Borrowing (New Loan Taken)  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-05`, `F-08`, `SR-01`  
**Linked Requirements:** FR-18, BR-01..05, BR-09..11, NFR-03  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

## 1. Feature SDS (Design & Invariants)

### 1.1 Behavior & Workflow
1. **Borrowing Workflow (Receipt -> `LOAN_TAKEN`):**
   - User opens "Receive Money" and selects a receiving `CASH` account (e.g., Bank).
   - Adds an allocation line targeting an active `LOAN_TAKEN` account (e.g., Personal Loan or Credit Card cash advance).
   - Effect: `CASH` balance increases by `amountMinor`; `LOAN_TAKEN` outstanding debt increases by `amountMinor` (`debt + a`).
   - Does **not** count as income in `GET /api/summary` (BR-05).

### 1.2 Layer Impact
- **Data / Prisma:** No schema change required (`AccountType.LOAN_TAKEN` already exists).
- **Domain:** Handled by `SR-01` Sprint 2 extension.
- **API:** `POST /api/transactions/receipt` accepts `LOAN_TAKEN` target accounts.
- **UI:** Receipt modal target dropdown includes active `LOAN_TAKEN` accounts.

---

## 2. Technical Specifications
- `POST /api/transactions/receipt` with `allocations: [{ targetAccountId: "<loanTakenId>", amountMinor: 1000000 }]` -> `201 Created`.
- **Errors:** `422 ACCOUNT_ARCHIVED` (BR-11), `404 ACCOUNT_NOT_FOUND` (BR-10), `422 ALLOCATION_SUM_MISMATCH` (BR-01), `422 FUTURE_DATE_DISALLOWED` (BR-09).

---

## 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-F10-01** | Borrow into Cash from Loan Taken | Bank = 5,000 THB, Loan Debt = 0; Receipt 10,000 THB into Bank from Loan Taken | `201 Created`; Bank = 15,000 THB; Loan Debt = 10,000 THB; Income summary = 0. |
| **AC-F10-02** | Mixed receipt (Income + Borrowing) | Receipt 15,000 THB: 5,000 Income + 10,000 Loan Taken | `201 Created`; Income summary += 5,000 THB; Loan Debt += 10,000 THB. |
| **AC-F10-03** | Reject archived Loan Taken target | Target `LOAN_TAKEN` is archived (`isActive: false`) | `422 ACCOUNT_ARCHIVED`; DB unchanged (NFR-03). |

---

## 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F10-01** | AC-F10-01 | API/DB Integration | `POST /api/transactions/receipt` targeting `LOAN_TAKEN`, check `GET /api/accounts` & `GET /api/summary`. | Status `201`; debt increased; income total = 0. |
| **TEST-F10-02** | AC-F10-02 | API/DB Integration | `POST /api/transactions/receipt` with one `INCOME` line and one `LOAN_TAKEN` line. | Status `201`; income total reflects only `INCOME` line. |
| **TEST-F10-03** | AC-F10-03 | API Integration | `POST /api/transactions/receipt` targeting archived `LOAN_TAKEN` account. | Status `422 ACCOUNT_ARCHIVED`. |

---

## 5. Definition of Done
- Borrowing via Receipt supported in API, ledger, and UI.
- Red tests committed before implementation; `TEST-F10-01..03` passing.
