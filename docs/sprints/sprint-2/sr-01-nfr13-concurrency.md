# Engineering Contract: SR-01 Sprint 2 Extensions & NFR-13 Concurrency Protection

**Contract ID:** `SR-01 / NFR-13`  
**Title:** Ledger Engine Sprint 2 Allocation Rules & Concurrent Overdraft Prevention  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `SR-01` (Sprint 1 Ledger Engine)  
**Linked Requirements:** SR-01, BR-01..08, NFR-03, NFR-04, NFR-09, NFR-13  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

## 1. Feature SDS (Design & Invariants)

### 1.1 Behavior & Workflow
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

### 1.2 Layer Impact
- **Domain (`src/domain/ledger/index.ts`):** Update `validateTransaction` and `deriveBalances` to support all Sprint 2 target rules and voided-transaction exclusion (`voidedAt != null` skipped).
- **Routes / DB (`src/routes/transactions.ts`):** Lock involved `Account` rows with `FOR UPDATE` inside `prisma.$transaction` before balance derivation and write.
- **UI:** No UI change in this contract (consumed by F-09, F-10, F-11, F-12).
- **Data / Prisma:** No schema migration needed for `FOR UPDATE` locking.

---

## 2. Technical Specifications
- **Locking query (PostgreSQL):**
  `await tx.$queryRaw\`SELECT id FROM "Account" WHERE id IN (${Prisma.join(sortedAccountIds)}) FOR UPDATE\`;`
- **Error codes:** `INSUFFICIENT_BALANCE` (422), `REPAYMENT_EXCEEDS_DEBT` (422), `INVALID_ALLOCATION_TARGET` (422), `SELF_TARGET_DISALLOWED` (422).

---

## 3. Acceptance Criteria (AC)

| AC ID | Scenario | Preconditions / Input | Expected Outcome |
|---|---|---|---|
| **AC-SR01-S2-01** | All Sprint 2 target types validated & derived | Unit inputs for `LOAN_GIVEN`, `LOAN_TAKEN` borrowing, and `CASH` transfers | `validateTransaction` accepts valid pairs and `deriveBalances` computes exact satang balances. |
| **AC-SR01-S2-02** | Transfer-out Cash overdraft rejected | `RECEIPT` into Bank B with transfer-out line from Bank A exceeding Bank A's balance | `validateTransaction` returns `valid: false`, `INSUFFICIENT_BALANCE`. |
| **AC-NFR13-01** | Concurrent payments cannot overdraw Cash | Cash balance = 1,000 THB; two concurrent `POST /api/transactions/payment` requests of 700 THB each | Exactly one succeeds (`201`), one is rejected (`422 INSUFFICIENT_BALANCE`), final Cash balance = 300 THB (>= 0). |

---

## 4. Software Test Specification (STS)

| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-SR01-S2-01** | AC-SR01-S2-01 | Unit | `ledger.test.ts` cases for `LOAN_GIVEN` lend/repay, `LOAN_TAKEN` borrow, `CASH` transfer. | All assertions pass; `src/domain/ledger` coverage >= 80% (NFR-09). |
| **TEST-SR01-S2-02** | AC-SR01-S2-02 | Unit | `validateTransaction` on `RECEIPT` with `CASH` source having insufficient balance. | Returns `{ valid: false, errorCode: 'INSUFFICIENT_BALANCE' }`. |
| **TEST-NFR13-01** | AC-NFR13-01 | API/DB Integration | `Promise.all` firing two 700 THB payments simultaneously against a 1,000 THB Cash account. | Responses are `[201, 422]`; DB balance is 300 THB; never negative. |

---

## 5. Definition of Done
- `src/domain/ledger/index.ts` updated with >= 80% line coverage.
- `FOR UPDATE` locking active in transaction endpoints.
- Red tests committed before implementation; `TEST-SR01-S2-01`, `TEST-SR01-S2-02`, and `TEST-NFR13-01` passing against PostgreSQL.
