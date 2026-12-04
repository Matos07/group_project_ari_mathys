# Engineering Contract: F-13 Opening Balance Management

**Feature ID:** `F-13` | **Sprint:** Sprint 3 | **Linked Requirements:** FR-12, BR-02, BR-06, BR-07, BR-09, BR-10, BR-12, BR-19  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

## 1. Feature SDS & Workflow
- Allows a user to edit an existing `OPENING_BALANCE` transaction by invoking the audit correction mechanism (`F-12`): the previous opening balance transaction is marked voided (`voidedAt`, `replacedById`) and a new `OPENING_BALANCE` transaction is linked (`replacesId`), preserving the previous value in the audit history (FR-12, BR-19).
- **Data / Prisma:** Reuses `F-12` void/replacement fields on `Transaction` (no additional schema change).
- **API:** `POST /api/transactions/:id/correct` (when original `kind === 'OPENING_BALANCE'`) or `PATCH /api/transactions/opening-balance/:id` delegating to the same atomic void+replace logic.
  - Validates `amountMinor` (positive integer <= 1,000,000,000), `date` (valid calendar date <= today, BR-09), and ensures resulting Cash balance across subsequent transactions does not become negative (BR-07).
- **UI:** "Edit Opening Balance" button next to accounts with an existing opening balance, opening a pre-filled modal and showing previous values in History.

## 2. Acceptance Criteria (AC)
| AC ID | Scenario | Expected Outcome |
|---|---|---|
| **AC-F13-01** | Edit existing opening balance | `201 Created`; old opening balance voided & visible in audit trail; account balance reflects new opening balance. |
| **AC-F13-02** | Reject edit causing negative Cash balance | `422 INSUFFICIENT_BALANCE`; original opening balance remains active. |
| **AC-F13-03** | Foreign opening balance isolation | `404 TRANSACTION_NOT_FOUND` (BR-10). |

## 3. Software Test Specification (STS)
| Test ID | Linked AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| **TEST-F13-01** | AC-F13-01 | API/DB Integration | Record opening balance 5,000 THB, edit to 8,000 THB, check `GET /api/accounts` & `GET /api/transactions`. | Status `201`; balance = 8,000 THB; old row has `voidedAt`. |
| **TEST-F13-02** | AC-F13-02 | API/DB Integration | Opening balance 5,000 THB, payment 4,000 THB, attempt to edit opening balance to 2,000 THB. | Status `422 INSUFFICIENT_BALANCE`. |
| **TEST-F13-03** | AC-F13-03 | API Integration | User B attempts to edit User A's opening balance. | Status `404`. |

## 4. Definition of Done
- Opening balance edit + audit history + UI modal implemented and `TEST-F13-01..03` passing.
