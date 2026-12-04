# Engineering Contract: F-12 Transaction Corrections with Audit Trail

**Feature ID:** `F-12`  
**Feature Name:** Transaction Corrections with Audit Trail  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-07`, `F-09`, `F-10`, `F-11`, `SR-01`  
**Linked Requirements:** FR-20, BR-06..08, BR-10, BR-19, NFR-03  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

## 1. Feature SDS (Design & Invariants)

### 1.1 Behavior & Workflow
1. **Correction Workflow (Void + Linked Replacement):**
   - User clicks "Correct" on a non-voided transaction in History (`GET /api/transactions`).
   - User edits the replacement details (e.g., `mainAccountId`, `totalMinor`, `transactionDate`, `description`, `allocations`) and submits to `POST /api/transactions/:id/correct`.
   - Inside a single atomic `prisma.$transaction` with `FOR UPDATE` account locks:
     1. Verify original transaction exists, belongs to `req.user.id` (404 if foreign, BR-10), and is not already voided (`409 TRANSACTION_ALREADY_VOIDED`).
     2. Derive balances **excluding** the original transaction (and all other voided transactions) so the replacement is validated against the clean state (BR-06, BR-07, BR-08).
     3. Validate the replacement transaction (same rules as `OPENING_BALANCE`, `RECEIPT`, or `PAYMENT`, including active accounts BR-11 and future-date check BR-09).
     4. Create the replacement transaction (`replacesId = original.id`) and mark the original as voided (`voidedAt = now()`, `replacedById = replacement.id`).
   - **Audit Trail (BR-19):** The original transaction is **never deleted**; it remains visible in `GET /api/transactions` with `voidedAt` and `replacedById` populated, while excluded from derived balances and income/expense totals.

### 1.2 Layer Impact
- **Data / Prisma (`prisma/schema.prisma`):** Add `voidedAt DateTime?`, `replacedById String? @unique`, and self-relation `replaces Transaction? @relation("TransactionCorrection", fields: [replacedById], references: [id])` / `replacedTransaction Transaction? @relation("TransactionCorrection")` + Prisma migration.
- **Domain (`src/domain/ledger/index.ts`):** `deriveBalances` and `computeIncomeExpenseSummary` skip any transaction where `voidedAt != null`.
- **API:** `POST /api/transactions/:id/correct`; update `GET /api/transactions` to include `voidedAt`, `replacedById`, and `replacesId` so the UI displays the audit trail.
- **UI (`src/views/overviewHtml.ts`):** Add "Correct" button on active history rows, pre-filled correction modal, and "VOIDED (Replaced)" badge on voided rows.

---

## 2. Technical Specifications

### 2.1 API Endpoint
- `POST /api/transactions/:id/correct`
  - **Auth:** `USER` role required (`401` unauth, `403` `ADMINISTRATOR`, `404` foreign transaction).
  - **Body:** Replacement payload matching `RECEIPT`/`PAYMENT` (`mainAccountId`, `totalMinor`, `transactionDate`, `description`, `allocations`) or `OPENING_BALANCE` (`amountMinor`, `date`, `description`).
  - **Response `201 Created`:** `{ "voidedTransactionId": "...", "replacementTransaction": { ... } }`
  - **Errors:**
    - `404 TRANSACTION_NOT_FOUND`: missing or foreign transaction (BR-10).
    - `409 TRANSACTION_ALREADY_VOIDED`: original was already corrected/voided.
    - `422 INSUFFICIENT_BALANCE` / `REPAYMENT_EXCEEDS_DEBT` / `ALLOCATION_SUM_MISMATCH` / `FUTURE_DATE_DISALLOWED` / `ACCOUNT_ARCHIVED`: replacement fails validation; original remains unvoided (NFR-03).

---

## 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-F12-01** | Correct an existing payment | Original payment 1,000 THB -> Dining; correct to 1,200 THB -> Dining | `201 Created`; original has `voidedAt` & `replacedById`; balances & expense summary reflect 1,200 THB (not 2,200). |
| **AC-F12-02** | Original remains visible in history | After correction, call `GET /api/transactions` | Both voided original and replacement appear in history with audit linkage (BR-19). |
| **AC-F12-03** | Reject double-correction | Call `POST /api/transactions/:id/correct` again on already-voided original | `409 TRANSACTION_ALREADY_VOIDED`; balances unchanged. |
| **AC-F12-04** | Atomic rollback on invalid replacement | Correction would overdraw Cash (BR-07) | `422 INSUFFICIENT_BALANCE`; original remains active (not voided, NFR-03). |
| **AC-F12-05** | Cross-user isolation | User B tries to correct User A's transaction | `404 TRANSACTION_NOT_FOUND` (BR-10). |

---

## 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F12-01** | AC-F12-01 | API/DB Integration | Create payment 1,000 THB, call `POST /api/transactions/:id/correct` with 1,200 THB, check balances & summary. | Status `201`; Bank & Expense reflect 1,200 THB only. |
| **TEST-F12-02** | AC-F12-02 | API/DB Integration | `GET /api/transactions` after correction. | Original present with `voidedAt != null` and `replacedById` matching new ID. |
| **TEST-F12-03** | AC-F12-03 | API Integration | `POST /api/transactions/:id/correct` twice on same original ID. | Second call returns `409 TRANSACTION_ALREADY_VOIDED`. |
| **TEST-F12-04** | AC-F12-04 | API/DB Integration | `POST /api/transactions/:id/correct` with amount exceeding Cash balance. | Status `422 INSUFFICIENT_BALANCE`; original `voidedAt` remains `null`. |
| **TEST-F12-05** | AC-F12-05 | API Integration | User 2 calls `/correct` on User 1's transaction. | Status `404 TRANSACTION_NOT_FOUND`. |

---

## 5. Definition of Done
- Prisma migration applied, correction endpoint + ledger exclusion + history audit UI implemented.
- Red tests committed before implementation; `TEST-F12-01..05` passing.
