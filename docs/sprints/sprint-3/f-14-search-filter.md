# Engineering Contract: F-14 Search and Filter Transactions

**Feature ID:** `F-14` | **Sprint:** Sprint 3 (Targeted for Sprint 2 progress in S2-08) | **Linked Requirements:** FR-23, BR-10, NFR-01, NFR-10  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

## 1. Feature SDS & Workflow
- Extends `GET /api/transactions` with optional query parameters:
  - `fromDate` (`YYYY-MM-DD`), `toDate` (`YYYY-MM-DD`) — validates calendar date and `fromDate <= toDate` (`400 INVALID_DATE_RANGE`).
  - `accountId` — matches transactions where `mainAccountId === accountId` OR any allocation line has `targetAccountId === accountId` (must belong to user or return empty/404 if non-existent).
  - `minAmountMinor`, `maxAmountMinor` — non-negative integers; `min <= max` (`400 INVALID_INPUT`).
  - `q` — case-insensitive substring match against `transaction.description` OR any `allocation.memo`.
- **Data / Prisma:** No schema change required.
- **UI:** Filter bar above the Transaction History table in `src/views/overviewHtml.ts` with Date From, Date To, Account dropdown, Min/Max THB, Search text, Apply, and Reset buttons.

## 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F14-01** | Filter by date range & account | `200 OK`; returns only matching transactions, newest first, paginated. |
| **AC-F14-02** | Filter by amount range & text `q` | `200 OK`; matches description or allocation memo (case-insensitive) within `[min, max]`. |
| **AC-F14-03** | Invalid range (`fromDate > toDate` or `min > max`) | `400 INVALID_DATE_RANGE` / `400 INVALID_INPUT`. |
| **AC-F14-04** | User isolation & auth | Returns only `req.user.id` transactions (BR-10); unauth returns `401` (NFR-01). |

## 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F14-01** | AC-F14-01 | API/DB Integration | `GET /api/transactions?fromDate=2026-10-01&toDate=2026-10-31&accountId=...`. | Status `200`; only matching transactions returned. |
| **TEST-F14-02** | AC-F14-02 | API/DB Integration | `GET /api/transactions?minAmountMinor=50000&maxAmountMinor=200000&q=grocer`. | Status `200`; matching memo/description within range. |
| **TEST-F14-03** | AC-F14-03 | API Integration | `GET /api/transactions?fromDate=2026-11-10&toDate=2026-11-01`. | Status `400 INVALID_DATE_RANGE`. |
| **TEST-F14-04** | AC-F14-04 | API Integration | User 2 searches with User 1's `accountId` or text. | Status `200` with 0 items (never leaks User 1 data). |

## 4. Definition of Done
- Query filters implemented in `GET /api/transactions` and History UI; `TEST-F14-01..04` passing.
