# Sprint 2 Engineering Contracts

**Sprint:** 2 — Core Expansion (Deliverable 2)  
**Target Delivery:** Project Deliverable 2 (29 November 2026)  
**Status:** v0.2 Contracts Ready (Pre-implementation baseline)  
**Engineering Discipline:** Specifications and red tests committed before implementation.

---

## 1. Product Definition of Done (Sprint 2)

An issue or feature in Sprint 2 is considered **Done** only when all of the following conditions are met:
1. **Contract Committed First:** Feature SDS, UI/API/data specifications, validation/error/permission rules, numbered AC, STS, and DoD are committed before implementation.
2. **Behavior Implemented:** All specified domain logic, API endpoints, database persistence, and UI behaviors exist and function according to the feature contract.
3. **Acceptance Criteria Verified:** Every Acceptance Criterion (AC) mapped to a Software Test Specification (STS) has an executed, passing automated test (Unit, API/DB Integration, or E2E).
4. **TDD Sequence Evidenced:** For domain and business-rule work, a failing test commit (`test: ...`) precedes the passing implementation commit (`feat: ...`).
5. **Clean Execution:** No test in the automated suite fails or is disabled/skipped to mask errors.
6. **Code Review Completed:** Teammate review on the PR into `sprint-2-staging` contains specific verification feedback, questions, or explicit approval rationale (authors never approve their own PRs).
7. **Traceability & Docs Updated:** `docs/traceability.md`, `docs/srs.md`, `docs/features.md`, `docs/system-sds.md`, and `README.md` reflect the verified state.
8. **No Plaintext Secrets:** Configuration is strictly externalized via environment variables.

---

## 2. Sprint 2 Contracts Index

| ID | Feature / Responsibility | File | Linked Requirements | Author / Owner |
|---|---|---|---|---|
| **F-08** | Account Management (Create, Rename, Archive) | [`f-08-account-management.md`](./f-08-account-management.md) | FR-09, FR-10, BR-10, BR-11, BR-13, BR-14, BR-16, NFR-01, NFR-10 | Mathys (`Matos07`) |
| **SR-01 / NFR-13** | Ledger Engine Sprint 2 Rules & Concurrency Protection | [`sr-01-nfr13-concurrency.md`](./sr-01-nfr13-concurrency.md) | SR-01, BR-01..08, NFR-03, NFR-04, NFR-09, NFR-13 | Ari (`ciiraak`) |
| **F-09** | Loans Given (Lend & Receive Repayment) | [`f-09-loans-given.md`](./f-09-loans-given.md) | FR-16, FR-17, BR-01..05, BR-07..11, NFR-03 | Ari (`ciiraak`) |
| **F-10** | Borrowing (New Loan Taken) | [`f-10-borrowing.md`](./f-10-borrowing.md) | FR-18, BR-01..05, BR-09..11, NFR-03 | Mathys (`Matos07`) |
| **F-11** | Transfers Between Cash/Bank Accounts | [`f-11-transfers.md`](./f-11-transfers.md) | FR-19, BR-01..05, BR-07, BR-09..11, NFR-03 | Mathys (`Matos07`) |
| **F-12** | Transaction Corrections with Audit Trail | [`f-12-transaction-corrections.md`](./f-12-transaction-corrections.md) | FR-20, BR-06..08, BR-10, BR-19, NFR-03 | Ari (`ciiraak`) |
