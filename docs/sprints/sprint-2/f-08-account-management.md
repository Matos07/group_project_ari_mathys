# Engineering Contract: F-08 Account Management

**Feature ID:** `F-08`  
**Feature Name:** Account Management (Create, Rename, Archive)  
**Sprint:** Sprint 2  
**Target Release:** Deliverable 2 (`v0.2.0-sprint2`)  
**Dependencies:** `F-03` (Account Overview)  
**Linked Requirements:** FR-09, FR-10, BR-10, BR-11, BR-13, BR-14, BR-16, NFR-01, NFR-10  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

---

## 1. Feature SDS (Design & Invariants)

### 1.1 Behavior & Workflow
1. **Create Account Workflow:**
   - User opens the "Create Account" modal/form on the Overview dashboard.
   - Selects `type` (`CASH`, `LOAN_TAKEN`, `LOAN_GIVEN`, `INCOME`, `EXPENSE`), `subtype` (`WALLET`, `BANK` for `CASH`; `CREDIT_CARD`, `OTHER_LOAN` for `LOAN_TAKEN`; `NONE` for `LOAN_GIVEN`, `INCOME`, `EXPENSE`), and `name` (trimmed, 1–80 chars).
   - Server validates uniqueness of `name` per user (case-insensitive, BR-14) and valid type/subtype pairing.
   - Account is persisted with `isActive = true` and appears immediately in the overview and transaction dropdowns.
2. **Rename & Archive Workflow:**
   - User selects "Rename" or "Archive" on an existing own account.
   - Rename updates `name` after checking case-insensitive uniqueness among the user's other accounts (BR-14). `type` and `subtype` cannot be changed after creation (BR-13).
   - Archive sets `isActive = false`. Historical transactions and derived balances remain intact in history/audit, while archived accounts cannot be selected as `mainAccountId` or `targetAccountId` in any new transaction (BR-11).

### 1.2 Layer Impact
- **Data / Prisma:** No schema change required (`Account` model already has `type`, `subtype`, `name`, `isActive`, `@@unique([userId, name])`). Note: case-insensitive uniqueness is enforced in the service/route layer before insert/update.
- **Domain:** No change to `src/domain/ledger/index.ts`.
- **API:** Add `POST /api/accounts` and `PATCH /api/accounts/:id`. Update `GET /api/accounts` to optionally support `?includeArchived=true` (default `false` or return `isActive` flag so UI can filter active vs archived).
- **UI:** Add "New Account" modal and per-account "Rename" / "Archive" actions in `src/views/overviewHtml.ts`.

---

## 2. Technical Specifications

### 2.1 API Endpoints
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

### 2.2 Validation, Boundaries & Permissions
- Name trimmed; empty string or length > 80 rejected (`400`).
- Allowed `(type, subtype)` pairs:
  - `CASH`: `WALLET` or `BANK`
  - `LOAN_TAKEN`: `CREDIT_CARD` or `OTHER_LOAN`
  - `LOAN_GIVEN`, `INCOME`, `EXPENSE`: `NONE` (default `NONE` if omitted)
- Archived account (`isActive === false`) rejected with `422 ACCOUNT_ARCHIVED` when referenced in `POST /api/transactions/opening-balance`, `POST /api/transactions/receipt`, `POST /api/transactions/payment`, or `POST /api/transactions/:id/correct`.

---

## 3. Acceptance Criteria (AC)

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

## 4. Software Test Specification (STS)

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

## 5. Definition of Done
- `POST /api/accounts`, `PATCH /api/accounts/:id`, archived-account transaction guard, and UI controls implemented.
- Red tests committed before implementation; all `TEST-F08-01..07` passing in CI.
- Teammate PR review completed and merged to `sprint-2-staging`.
