# Engineering Contract: F-15 Favorites and Duplication

**Feature ID:** `F-15` | **Sprint:** Sprint 3 | **Linked Requirements:** FR-26, FR-27, FR-28, BR-10, BR-20  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

## 1. Feature SDS & Workflow
- **Favorites (FR-26, FR-27, BR-20):**
  - Users can mark/unmark any of their own transactions as favorite (`PATCH /api/transactions/:id/favorite` with `{ isFavorite: boolean }`) and list favorites (`GET /api/transactions/favorites` or `GET /api/transactions?favoritesOnly=true`).
  - Favorites are private to their owner (`404` on foreign transaction, BR-10).
- **Duplication (FR-28, BR-20):**
  - `GET /api/transactions/:id/duplicate` returns an unsaved draft payload (`kind`, `mainAccountId`, `totalMinor`, `description`, `allocations`, `transactionDate: today`) without persisting anything to the DB.
  - UI "Duplicate" button opens the Receipt or Payment modal pre-filled with the draft; nothing is saved until the user submits.
- **Data / Prisma:** Add `isFavorite Boolean @default(false)` on `Transaction` + Prisma migration.

## 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F15-01** | Mark/unmark & list favorites | `200 OK`; `GET /api/transactions/favorites` returns only user's favorited transactions. |
| **AC-F15-02** | Duplicate creates unsaved draft | `GET /api/transactions/:id/duplicate` returns pre-filled JSON; DB transaction count unchanged. |
| **AC-F15-03** | Foreign favorite/duplicate isolation | User B accessing User A's transaction gets `404` (BR-10, BR-20). |

## 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F15-01** | AC-F15-01 | API/DB Integration | `PATCH /api/transactions/:id/favorite` `{ isFavorite: true }`, then `GET /api/transactions/favorites`. | Status `200`; transaction listed; unmark removes it. |
| **TEST-F15-02** | AC-F15-02 | API/DB Integration | `GET /api/transactions/:id/duplicate`, check `prisma.transaction.count()`. | Status `200` with draft fields; count unchanged. |
| **TEST-F15-03** | AC-F15-03 | API Integration | User 2 calls `/favorite` or `/duplicate` on User 1 transaction. | Status `404`. |

## 4. Definition of Done
- `isFavorite` migration, favorite endpoints, duplicate draft endpoint, and UI controls implemented; `TEST-F15-01..03` passing.
