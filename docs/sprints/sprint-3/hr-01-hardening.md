# Engineering Contract: HR-01 Product Hardening & Performance Benchmark

**Contract ID:** `HR-01` | **Sprint:** Sprint 3 | **Linked Requirements:** NFR-10, NFR-11  
**Version:** v0.2 (Pre-implementation baseline) — 2026-12-04  

## 1. Scope & Verification Plan
- **NFR-10 (UI States & Responsiveness):** Audit all Sprint 1, Sprint 2, and Sprint 3 screens for validation, loading, empty, and error states, and verify usability at `360px` mobile width.
- **NFR-11 (Performance Benchmark):** Run automated benchmark script generating 5,000 synthetic transactions for a user and measuring p95 latency of `GET /api/transactions` and `GET /api/summary` — target `<= 500 ms`.
- **Full Regression & UAT Retest:** Execute full automated suite, verify all UAT defects resolved, record final demo video, and tag `v1.0.0` by 13 December 2026.

## 2. Acceptance Criteria & STS
| Test ID | Linked NFR | Level | Action | Expected Result |
|---|---|---|---|---|
| **TEST-HR01-01** | NFR-11 | Performance Script | Seed 5,000 transactions; measure 50 requests to `/api/transactions` & `/api/summary`. | p95 response time <= 500 ms. |
| **TEST-HR01-02** | NFR-10 | UI / Responsive Check | Inspect all forms/tables at 360px width + verify loading/empty/error states. | No horizontal overflow; all 4 UI states present. |
