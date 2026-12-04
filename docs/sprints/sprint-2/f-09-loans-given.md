# Engineering Contract: F-09 Loans Given (Lend & Receive Repayment)

**Feature ID:** `F-09`  
**Feature Name:** Loans Given: Lend and Receive Repayment  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-05`, `F-06`, `F-08`, `SR-01`  
**Linked Requirements:** FR-16, FR-17, BR-01..05, BR-07..11, NFR-03  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

## 1. Feature SDS (Design & Invariants)

### 1.1 Behavior & Workflow
1. **Lending Money (Payment -> `LOAN_GIVEN`):**
   - User creates a Payment from a `CASH` or `LOAN_TAKEN` account and adds an allocation line targeting an active `LOAN_GIVEN` account (e.g., "Friend Bob").
   - Effect: `LOAN_GIVEN` owed balance increases by `amountMinor` (`owed + a`). Main `CASH` decreases (or `LOAN_TAKEN` debt increases). Does **not** count as expense (BR-05).
2. **Receiving Repayment (Receipt -> `LOAN_GIVEN`):**
   - User creates a Receipt into a `CASH` account and adds an allocation line targeting an active `LOAN_GIVEN` account.
   - Effect: `CASH` balance increases by `amountMinor`; `LOAN_GIVEN` owed balance decreases by `amountMinor` (`owed - a`). Does **not** count as income (BR-05).
   - Validation (BR-08): Total repayment amount across all lines targeting the same `LOAN_GIVEN` account in the transaction must not exceed its current outstanding owed amount.

### 1.2 Layer Impact
- **Data / Prisma:** No schema change required (`AccountType.LOAN_GIVEN` already exists).
- **Domain:** Handled by `SR-01` Sprint 2 extension.
- **API:** `POST /api/transactions/payment` and `POST /api/transactions/receipt` accept `LOAN_GIVEN` target accounts.
- **UI:** Payment modal and Receipt modal target dropdowns include active `LOAN_GIVEN` accounts.

---

## 2. Technical Specifications

### 2.1 API Endpoints
- `POST /api/transactions/payment` with `allocations: [{ targetAccountId: "<loanGivenId>", amountMinor: 50000 }]` -> `201 Created`.
- `POST /api/transactions/receipt` with `allocations: [{ targetAccountId: "<loanGivenId>", amountMinor: 30000 }]` -> `201 Created`.
- **Errors:**
  - `422 REPAYMENT_EXCEEDS_DEBT`: receipt repayment exceeds `LOAN_GIVEN` outstanding owed amount (BR-08).
  - `422 INSUFFICIENT_BALANCE`: lending from `CASH` exceeds available balance (BR-07).
  - `422 ACCOUNT_ARCHIVED`: target `LOAN_GIVEN` account is archived (BR-11).
  - `404 ACCOUNT_NOT_FOUND`: foreign `LOAN_GIVEN` account (BR-10).

---

## 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-F09-01** | Lend money from Cash to Loan Given | Bank = 10,000 THB; Payment 2,000 THB to `LOAN_GIVEN` | `201 Created`; Bank = 8,000 THB; Loan Given owed = 2,000 THB; Expense summary = 0. |
| **AC-F09-02** | Receive partial repayment on Loan Given | Loan Given owed = 2,000 THB; Receipt 1,200 THB into Bank from `LOAN_GIVEN` | `201 Created`; Bank increases by 1,200 THB; Loan Given owed = 800 THB; Income summary = 0. |
| **AC-F09-03** | Reject repayment exceeding owed amount | Loan Given owed = 800 THB; Receipt 1,000 THB (or two lines 500 + 500) | `422 REPAYMENT_EXCEEDS_DEBT`; balances unchanged (NFR-03). |
| **AC-F09-04** | Foreign Loan Given isolation | User 1 targets User 2's `LOAN_GIVEN` account | `404 ACCOUNT_NOT_FOUND` (BR-10). |

---

## 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F09-01** | AC-F09-01 | API/DB Integration | `POST /api/transactions/payment` to `LOAN_GIVEN`, then check `GET /api/accounts` and `GET /api/summary`. | Status `201`; owed increased; expense total unchanged. |
| **TEST-F09-02** | AC-F09-02 | API/DB Integration | `POST /api/transactions/receipt` from `LOAN_GIVEN`, then check `GET /api/accounts` and `GET /api/summary`. | Status `201`; owed decreased; income total unchanged. |
| **TEST-F09-03** | AC-F09-03 | API/DB Integration | `POST /api/transactions/receipt` with two lines summing above owed balance. | Status `422 REPAYMENT_EXCEEDS_DEBT`; DB row count unchanged. |
| **TEST-F09-04** | AC-F09-04 | API Integration | User 1 posts payment/receipt referencing User 2's `LOAN_GIVEN` ID. | Status `404 ACCOUNT_NOT_FOUND`. |

---

## 5. Definition of Done
- Lending and Loan-Given repayment supported in API, ledger, and UI.
- Red tests committed before implementation; `TEST-F09-01..04` passing.
