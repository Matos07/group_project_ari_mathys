# CPE334 Lab 6 — Independent User Acceptance Testing and Defect Management

**Course:** CPE334 Software Engineering — Semester 1/2026  
**Product Team (T2 — Own App):** Ari (`69540460006`) & Mathys (`69540460017`)  
**Project / Theme:** MoneyLogger — Personal Money and Expense Logging System (Personal Finance)  
**Sprint 1 Scope:** `F-01` to `F-07`, `SR-01`, `SR-02` (excludes Sprint 2/3 features `F-08` to `F-17`)  
**Repository URL:** https://github.com/Matos07/group_project_ari_mathys  
**Tested Sprint 1 Commit / Tag:** `v0.1.0-sprint1` (`5398affee8fdbd47302f97ea2fbed41198aaf1dd` on `main`; Sprint 1 deliverable baseline `50e01c3` on `sprint1-staging`, deployed with Lab 5 Cloud Run infrastructure; Sprint 1 scope and contract unchanged)  
**Deployed URL & Revision:** https://sc3de6abc-4d7hbszvwq-as.a.run.app / `sc3de6abc-00006-c8g` (`@sha256:9ac6484b74c3700dc96956d87bbfe87b3e82f2dfe465d35756f940a56ab03d22`)  

**Partner / UAT Team (T1):** Delrieu Clément (`69540460016`), Carré Baptiste (`69540460014`)  
**Partner Product Tested by Your Team:** Unimerch — URL: `⬜ TODO(human): partner deployed URL` — Tested Version: `⬜ TODO(human): partner tag/commit/revision`  
**Final Sprint 1 UAT Decision (for Your Product, by T1):** `⬜ TODO(human): Accepted | Accepted with minor limitations | Not Accepted`  
**Final Sprint 1 UAT Decision (for Partner's Product, by T2):** `⬜ TODO(human): Accepted | Accepted with minor limitations | Not Accepted`  

---

## Table of Contents

| Section | Description | Page Range | Evidence IDs | Status |
|---|---|---|---|---|
| **Front Page & Version Table** | Identities, scope, baseline tag/commit, URL, version traceability | — | `EV-A-01`, `EV-A-02`, `EV-A-03` | ✅ done |
| **Part A** | UAT Preparation and Handoff (Product Team) | — | `EV-A-01`, `EV-A-02`, `EV-A-03` … | 🟡 partial |
| **Part B** | Independent Execution (UAT Team on Partner's Release) | — | `EV-B-01` … | ⬜ missing |
| **Part C** | Defect Reporting and Triage (Outgoing & Received) | — | `EV-C-01` … | ⬜ missing |
| **Part D** | Resolution, RED/GREEN Regression, Redeploy & Retest | — | `EV-D-01` … | ⬜ missing |
| **Appendices** | Contract Excerpts, Contributions, AI Use, Limitations, Acceptance Record | — | — | ⬜ missing |

---

## Version Traceability Table

*(Status: ✅ done for L6-01 baseline; subsequent rows filled during defect/fix cycle)*

| Stage | Branch / Tag | Commit SHA | Deployed Cloud Run Revision | Notes |
|---|---|---|---|---|
| **Sprint 1 Baseline (L6-01)** | `main` / `v0.1.0-sprint1` | `5398affee8fdbd47302f97ea2fbed41198aaf1dd` | `sc3de6abc-00006-c8g` | Lab 5 deployed release of Sprint 1 (`50e01c3` + Cloud SQL/Cloud Run deployment fixes; Deploy demo run `45563442164`; Sprint 1 scope `F-01`–`F-07`, `SR-01`, `SR-02` unchanged) |
| **Defective Commit (if any)** | `—` | `—` | `—` | Filled during L6-08/L6-09 if defects are accepted |
| **RED Test Commit** | `—` | `—` | `—` | Filled during L6-09 |
| **GREEN Fix + Regression** | `—` | `—` | `—` | Filled during L6-10 |
| **Corrected Release** | `—` | `—` | `—` | Filled during L6-11 |

---

## Part A — UAT Preparation and Handoff (Product Team)

### A.1 Baseline & Scope Freeze (`L6-01`) — ✅ done
- **Product:** MoneyLogger — Personal Money and Expense Logging System (Personal Finance).
- **In-Scope (Sprint 1):** `F-01` to `F-07`, `SR-01`, `SR-02` (User authentication & sessions, Admin user management, Account overview, Opening balance, Receive money, Payment/charge/repayment transactions, Transaction history & period summary, input validation & RBAC).
- **Out-of-Scope:** Sprint 2 and Sprint 3 features (`F-08` to `F-17`), which are excluded from Sprint 1 acceptance.
- **Baseline Verification:**
  - `git rev-parse "v0.1.0-sprint1^{commit}"`: `5398affee8fdbd47302f97ea2fbed41198aaf1dd` (`2026-11-25 13:49:17 +0700`, `Merge pull request #47 from Matos07/lab5-staging`).
  - Cloud Run deployment record (`Deploy demo` run `45563442164`): revision `sc3de6abc-00006-c8g` serving 100% traffic, `IMAGE_TAG: 5398affee8fdbd47302f97ea2fbed41198aaf1dd`, digest `sha256:9ac6484b74c3700dc96956d87bbfe87b3e82f2dfe465d35756f940a56ab03d22`.
  - Health endpoint check (`EV-A-01`): `GET https://sc3de6abc-4d7hbszvwq-as.a.run.app/api/health` returned `HTTP/1.1 200 OK` with `{"status":"ok"}` on `2026-11-29 15:57:27 +07:00`.
  - Deployment summary screenshot (`EV-A-02`): [EV-A-02_baseline_deploy-summary.png](./evidence/EV-A-02_baseline_deploy-summary.png) — GitHub Actions `Deploy demo` #8 (`5398aff` on `main`, `Success`), showing `Commit image tag: 5398affee8fdbd47302f97ea2fbed41198aaf1dd`, `Digest: ...@sha256:9ac6484b74c3700dc96956d87bbfe87b3e82f2dfe465d35756f940a56ab03d22`, `URL: https://sc3de6abc-4d7hbszvwq-as.a.run.app`, and `Smoke test: passed`.
  - Live deployed app screenshot (`EV-A-03`): [EV-A-03_baseline_deployed-app.png](./evidence/EV-A-03_baseline_deployed-app.png) — MoneyLogger Sign In screen loaded from `https://sc3de6abc-4d7hbszvwq-as.a.run.app` (`2026-11-29 16:18 +07:00`, revision `sc3de6abc-00006-c8g`, no secrets exposed).
  - External reachability verified by Mathys (`2026-11-29 16:18 +07:00`).

### A.2 Executable UAT Case Suite (`L6-02`) — ⬜ missing
*(To be completed in L6-02 by Mathys, reviewed by Ari. Draft starter exists in `docs/labs/lab-06/Money-uat-handoff.md`.)*

### A.3 Safe Handoff Package (`L6-03`) — ⬜ missing
*(To be completed in L6-03 by Ari, reviewed by Mathys. Accounts table with labels/roles only — no secrets — data setup, and reset/cleanup procedure.)*

### A.4 Handoff Exchange & Readiness Confirmation (`L6-04`) — ⬜ missing
*(To be completed in L6-04 by Mathys, reviewed by Ari. Log date, channel, what was sent, partner's confirmation, and schedule for Gates G1–G4.)*

---

## Part B — Independent Execution (Your Team as UAT Team on Unimerch)

*(Status: ⬜ missing — L6-05 & L6-06. Execute Team 1's prepared Sprint 1 cases on Unimerch's recorded deployed release. Both Ari and Mathys must participate. Never copy expected results into Actual Result.)*

### B.1 Execution Log
| Case ID | Category | Tester Name(s) | Date / Time (ICT) | Tested Version / Revision | Inputs Used | Actual Result | Status (`PASS`/`FAIL`/`BLOCKED`) | Evidence ID |
|---|---|---|---|---|---|---|---|---|
| `⬜ TODO(human)` | Normal Journey | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `EV-B-01` |
| `⬜ TODO(human)` | Business Rule / Boundary | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `EV-B-02` |
| `⬜ TODO(human)` | Forbidden Role / Ownership | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `EV-B-03` |
| `⬜ TODO(human)` | State / History / Persistence | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `EV-B-04` |

### B.2 Selected Execution Evidence
*(For each `EV-B-xx`: include Evidence ID, action, expected vs. actual result, timestamp, tested commit/revision, and readable screenshot or log excerpt.)*

---

## Part C — Defect Reporting and Triage

### C.1 Outgoing Defect Reports (`L6-07` — T2 Reporting on Unimerch) — ⬜ missing
*(For each actual failure found during Part B, or state "None — all partner Sprint 1 cases passed".)*

| Issue ID | Product Owner / Team | Reporter | Tested Version | Linked Case / Req | Preconditions & Steps | Expected Result | Actual Result | Severity & User Impact | Evidence ID |
|---|---|---|---|---|---|---|---|---|---|
| `⬜ TODO(human)` | T1 (Unimerch) | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `EV-C-01` |

### C.2 Triage of Received Findings (`L6-08` — T2 Triaging T1's Findings on MoneyLogger) — ⬜ missing
*(Record every finding received from Team 1, or state "None — partner UAT reported no defects; see Section 3.5 controlled exercise in Part D".)*

| Issue ID | Reporter (UAT Team) | Linked Case / Req | Classification (`Accepted Defect` / `Duplicate` / `Not-Defect` / `Enhancement`) | Severity | Reason Tied to Sprint 1 Contract | Owner | Fix Status & Disposition |
|---|---|---|---|---|---|---|---|
| `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` |

---

## Part D — Resolution, RED/GREEN Regression, and Independent Retest

### D.1 RED → GREEN Automated Regression Evidence (`L6-09`–`L6-11`) — ⬜ missing
*(If no natural defect was found, follow Lab 6 Section 3.5 / L6-14: request a controlled defect exercise from the instructor/TA on an isolated branch, keeping the healthy Sprint 1 release separate.)*
- **Test File & Test ID:** `⬜ TODO(human)`
- **Command:** `⬜ TODO(human)`
- **RED Output (failing against defective implementation):** `⬜ TODO(human)`
- **Relevant Code Diff:** `⬜ TODO(human)`
- **GREEN Output (passing after fix, plus full regression suite):** `⬜ TODO(human)`
- **PR Review & CI / Redeployment Smoke Check:** `⬜ TODO(human)`

### D.2 Independent UAT Retest of Partner's Corrections (`L6-12`) — ⬜ missing
*(T2 re-testing Unimerch's corrected release.)*

### D.3 Final UAT Acceptance Decision on Partner's Product (`L6-13`) — ⬜ missing
*(Written by T2 for Unimerch.)*

### D.4 Partner's Final UAT Acceptance Decision on MoneyLogger — ⬜ missing
*(Recorded by Team 1 on MoneyLogger's exact tested release.)*

| Field | Value |
|---|---|
| **Final Sprint 1 Decision** | `⬜ TODO(human): Accepted | Accepted with minor limitations | Not Accepted` |
| **Exact Tested Release / Revision** | `⬜ TODO(human)` |
| **Independent UAT Tester(s)** | Delrieu Clément (`69540460016`), Carré Baptiste (`69540460014`) |
| **Retest Date / Time** | `⬜ TODO(human)` |
| **Retest Observations / Evidence ID** | `⬜ TODO(human)` |
| **Accepted Minor Limitations (if any)** | `⬜ TODO(human)` |

---

## Appendices (`L6-15`) — ⬜ missing

### Appendix A: Relevant Sprint 1 Contract Excerpts
*(Embed only the relevant Sprint 1 contract excerpts referenced by `UAT-01`…`UAT-05`, not the full SRS.)*

### Appendix B: Team Contribution Table
| Member | Part A (UAT Prep) | Part B (Partner UAT) | Part C (Reporting & Triage) | Part D (Fix / Retest / Report) |
|---|---|---|---|---|
| **Ari (`69540460006`)** | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` |
| **Mathys (`69540460017`)** | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` | `⬜ TODO(human)` |

### Appendix C: AI-Use Declaration
- `⬜ TODO(human): Summarize AI tool + task per Issue; all outputs verified by team members.`

### Appendix D: Known Limitations
- `⬜ TODO(human): Document any accepted minor limitations or environment notes.`
