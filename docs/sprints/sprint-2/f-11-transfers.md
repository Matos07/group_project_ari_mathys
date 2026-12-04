# Engineering Contract: F-11 Transfers Between Cash/Bank Accounts

**Feature ID:** `F-11`  
**Feature Name:** Transfers Between Cash/Bank Accounts  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-05`, `F-06`, `F-08`, `SR-01`  
**Linked Requirements:** FR-19, BR-01..05, BR-07, BR-09..11, NFR-03  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

## 1. Feature SDS (Design & Invariants)

### 1.1 Behavior & Workflow
1. **Transfer Out (Payment -> `CASH`):**
   - User creates a Payment from `CASH` (or `LOAN_TAKEN` cash advance) and allocates a line to another active `CASH` account.
   - Effect: Source `CASH` balance `- a` (subject to BR-07 no-overdraft check), target `CASH` balance `+ a`.
2. **Transfer In (Receipt -> `CASH`):**
   - User creates a Receipt into destination `CASH` and allocates a line from another active `CASH` account.
   - Effect: Destination `CASH` balance `+ a`, source `CASH` balance `- a` (subject to BR-07 no-overdraft check on the source `CASH` account).
3. **Invariants:**
   - Self-transfer (`targetAccountId === mainAccountId`) is rejected with `422 SELF_TARGET_DISALLOWED` (BR-04).
   - Transfers never count as income or expense (BR-05).

### 1.2 Layer Impact
- **Data / Prisma:** No schema change required.
- **Domain:** Handled by `SR-01` Sprint 2 extension.
- **API:** `POST /api/transactions/payment` and `POST /api/transactions/receipt` accept `CASH` target accounts (when `targetAccountId !== mainAccountId`).
- **UI:** Payment and Receipt target dropdowns include other active `CASH` accounts.

---

## 2. Technical Specifications
- `POST /api/transactions/payment` (Cash A -> Cash B) and `POST /api/transactions/receipt` (Cash B <- Cash A) -> `201 Created`.
- **Errors:** `422 SELF_TARGET_DISALLOWED` (BR-04), `422 INSUFFICIENT_BALANCE` (BR-07), `422 ACCOUNT_ARCHIVED` (BR-11), `404 ACCOUNT_NOT_FOUND` (BR-10).

---

## 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-F11-01** | Transfer via Payment | Bank = 10,000 THB, Wallet = 500 THB; Payment 2,000 THB from Bank to Wallet | `201 Created`; Bank = 8,000 THB; Wallet = 2,500 THB; Income/Expense = 0. |
| **AC-F11-02** | Transfer via Receipt | Bank = 8,000 THB, Wallet = 2,500 THB; Receipt 1,000 THB into Bank from Wallet | `201 Created`; Bank = 9,000 THB; Wallet = 1,500 THB; Income/Expense = 0. |
| **AC-F11-03** | Reject self-transfer | Main = Bank, Target = Bank | `422 SELF_TARGET_DISALLOWED` (BR-04). |
| **AC-F11-04** | Reject overdraft on transfer | Wallet = 500 THB; Receipt 1,000 THB into Bank from Wallet | `422 INSUFFICIENT_BALANCE` (BR-07); balances unchanged. |

---

## 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F11-01** | AC-F11-01 | API/DB Integration | `POST /api/transactions/payment` from Bank to Wallet, check balances & summary. | Status `201`; Bank -2k, Wallet +2k; summary unchanged. |
| **TEST-F11-02** | AC-F11-02 | API/DB Integration | `POST /api/transactions/receipt` into Bank from Wallet, check balances & summary. | Status `201`; Bank +1k, Wallet -1k; summary unchanged. |
| **TEST-F11-03** | AC-F11-03 | API Integration | `POST /api/transactions/payment` with `targetAccountId === mainAccountId`. | Status `422 SELF_TARGET_DISALLOWED`. |
| **TEST-F11-04** | AC-F11-04 | API/DB Integration | `POST /api/transactions/receipt` transferring more than source Cash balance. | Status `422 INSUFFICIENT_BALANCE`; DB unchanged. |

---

## 5. Definition of Done
- Cash/Bank transfers supported via both Payment and Receipt in API, ledger, and UI.
- Red tests committed before implementation; `TEST-F11-01..04` passing.
