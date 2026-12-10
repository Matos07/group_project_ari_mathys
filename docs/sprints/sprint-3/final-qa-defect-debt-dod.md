# Final QA: Defect/Debt Register & Product Definition of Done Review

**Issue:** `#119` (`S3-06`)  
**Release Baseline:** `v1.0.0` (Sprints 1–3 Complete)  
**Date:** 2026-12-10  

---

## 1. Final Defect & Blocker Status

| ID | Severity | Source | Affected Behavior | Status | Fix / Release Version | Notes / Next Action |
|---|---|---|---|---|---|---|
| **L5-DEF-01** | Major | Lab 5 Deploy | Startup seed, `SESSION_SECRET` binding, `migrate` job command | **Resolved** | `v0.1.0-sprint1` (`5398aff`) | Verified in Cloud Run `sc3de6abc-00006-c8g` |
| **#73 (`UAT-DEF-01`)** | Minor | Lab 6 UAT | Invalid calendar dates (`2026-02-30`) bypassed `BR-09` | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`) | `def73_invalid_calendar_date.test.ts` (5/5 PASS) |
| **#74 (`UAT-DEF-02`)** | Minor | Lab 6 UAT | Malformed `allocations: [null]` caused HTTP `500` | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`) | `receipt.test.ts` & `payment.test.ts` PASS |
| **#75 (`UAT-DEF-03`)** | Minor | Lab 6 UAT | Period summary swallowed `400 INVALID_DATE_RANGE` | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`) | `def75_summary_date_range_error.test.ts` (2/2 PASS) |
| **#76 (`UAT-DEF-04`)** | Minor | Lab 6 UAT | Opening balance allowed future dates (`BR-09`) | **Resolved** | `v0.1.1-sprint1-fix` (`ab57853`) | `openingBalance.test.ts` PASS |
| **S3-DEF-01** | Major | Sprint 3 (`F-13`) | Correcting Cash `OPENING_BALANCE` below payments skipped `BR-07` | **Resolved** | `sprint-3-staging` (`648a566`, PR `#112`) | `TEST-F13-02` PASS (`422 OVERDRAFT_DISALLOWED`) |
| **S3-DEF-02** | Minor | Sprint 3 (`F-17`) | Merge conflict dropped closing braces in `fetchReports()` & wrong admin email | **Resolved** | `sprint-3-staging` (`c7391f4`, `e2a88f1`, PR `#124`) | `reports.test.ts` PASS |
| **GCP-BLK-01** | External Blocker | Course GCP Infra | Course project `cpe-se-course-2026` (`#670075229477`) Cloud SQL suspended after billing interruption (`GET /api/ready` → `db: disconnected`) | **Blocked (External)** | Reported to TA (`2026-12-04`, `2026-12-07`) | Re-run `Deploy demo` once TA restarts Cloud SQL; full local container deploy (`docker compose up --build`) verified |

---

## 2. Known Limitations & Technical Debt

| ID | Type | Description & Impact | Sensible Next Action |
|---|---|---|---|
| **DEBT-01** | Presentation Debt | UI is served as server-rendered HTML/inline JS (`src/views/overviewHtml.ts`, `src/views/adminUsersHtml.ts`) rather than a modular component bundle, which increases file size (~2,500 lines) and makes fine-grained frontend unit testing harder. | Split client scripts into modular TypeScript/React components post-delivery without altering API contracts. |
| **DEBT-02** | Query Scaling Debt | `deriveBalances`, `calculateIncomeExpenseSummary`, and `calculateCategorySpendingSummary` fetch all user transactions into Node memory before aggregating. With composite indexes (`20261210150500_performance_indexes`), 5,000 transactions meet `NFR-11` (`<= 500 ms` p95), but 50k+ rows would benefit from SQL `SUM`/`GROUP BY`. | Push period/category aggregations to SQL `GROUP BY` if per-user volume grows beyond 10k rows. |
| **LIM-01** | Scope Limitation | Single currency (THB satang), synthetic demo accounts only (no self-registration), and on-screen reports only (no CSV/PDF export), all per SRS Section 3 & `Q-04`. | Intentional product exclusions; no action required unless scope expands. |

---

## 3. Product Definition of Done (DoD) Review

| DoD Criterion | Evidence & Status | Verdict |
|---|---|---|
| **1. Required Behavior (`F-01`–`F-17`, `SR-01`, `SR-02`, `HR-01`)** | All 17 features and 3 system responsibilities implemented across Sprints 1–3 (`docs/features.md` v1.0). | **Met** |
| **2. Acceptance Criteria & Automated Tests** | All `FR-01..28`, `BR-01..21`, and `NFR-01..13` mapped in `docs/traceability.md` and verified in CI (`CI & Docker Build` against PostgreSQL 16). | **Met** |
| **3. TDD Red/Green Sequence** | Domain/rule and UI changes preceded by failing `test:` commits (`caaeaa7`, `1fe353d`, `403c15e`, `672a2c7`, `13100d0`, `a2e97e7`) before `feat:` commits. | **Met** |
| **4. Teammate Code Review & Staging Integration** | Every feature PR (`#99`–`#108`, `#112`, `#123`–`#126`) reviewed by the non-author teammate and integrated into `sprint-N-staging` before `main`. | **Met** |
| **5. Independent Acceptance (Lab 6 UAT)** | Team 1 executed independent UAT (`UAT-01`–`UAT-05`), reported `#73`–`#76`, and signed Gate G4 `Accepted` after `v0.1.1-sprint1-fix`. | **Met** |
| **6. Deployment & Reproducibility** | Reproducible 1-command local container (`docker compose up --build`) + 5-command Node/Postgres setup (`README.md`). GCP Cloud Run pipeline (`deploy.yml`) intact; live Cloud SQL blocked externally (`GCP-BLK-01`). | **Met (Local) / Blocked Externally (GCP Cloud SQL)** |
| **7. Documentation & Traceability** | `docs/srs.md`, `docs/features.md`, `docs/system-sds.md`, `docs/traceability.md`, `docs/contributions.md`, `docs/ai-use.md`, and `README.md` all updated at `v1.0`. | **Met** |
| **8. No Plaintext Secrets** | `.env` gitignored; `.env.example` uses synthetic placeholders; `SEED_PASSWORD` & `SESSION_SECRET` injected via environment. | **Met** |
