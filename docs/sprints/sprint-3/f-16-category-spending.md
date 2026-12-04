# Engineering Contract: F-16 Category Spending Summary

**Feature ID:** `F-16` | **Sprint:** Sprint 3 | **Linked Requirements:** FR-24, BR-05, BR-10, NFR-11  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

## 1. Feature SDS & Workflow
- Computes total spending per `EXPENSE` account for a given date range (`from`, `to`), excluding voided transactions and excluding non-expense flows (transfers, repayments, loans given, opening balances per BR-05).
- **Data / Prisma:** No schema change required.
- **API:** `GET /api/summary/categories?from=YYYY-MM-DD&to=YYYY-MM-DD`
  - **Response `200 OK`:** `{ "from": "...", "to": "...", "totalExpenseMinor": 120000, "categories": [{ "accountId": "...", "name": "Dining", "amountMinor": 80000, "formatted": "800.00 THB" }] }` (sorted descending by `amountMinor`).
  - **Errors:** `400 INVALID_DATE`, `400 INVALID_DATE_RANGE` (`from > to`).
- **UI:** Category Spending breakdown panel/table under Period Summary.

## 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F16-01** | Category totals for period | `200 OK`; sums only non-voided `EXPENSE` allocation lines in `[from, to]`. |
| **AC-F16-02** | Excludes non-expense lines | Loan repayments, lending, transfers, and voided transactions do not appear in category spending (BR-05). |
| **AC-F16-03** | Invalid date range | `400 INVALID_DATE_RANGE`. |

## 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F16-01** | AC-F16-01 | API/DB Integration | Record Dining 800, Groceries 400, query `GET /api/summary/categories`. | Status `200`; Dining 80000, Groceries 40000, total 120000. |
| **TEST-F16-02** | AC-F16-02 | API/DB Integration | Include a card repayment + voided expense in same range. | Neither included in category totals. |
| **TEST-F16-03** | AC-F16-03 | API Integration | `GET /api/summary/categories?from=2026-11-10&to=2026-11-01`. | Status `400 INVALID_DATE_RANGE`. |

## 4. Definition of Done
- Category spending endpoint and UI breakdown implemented; `TEST-F16-01..03` passing.
