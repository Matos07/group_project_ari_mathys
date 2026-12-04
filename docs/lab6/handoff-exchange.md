# MoneyLogger — Handoff Exchange & Readiness Confirmation (`L6-04`)

**Cross-Team Gate G1 — Handoff & Readiness Protocol**  
**Product Team (T2 — MoneyLogger):** Ari (`69540460006`) & Mathys (`69540460017`)  
**Partner / UAT Team (T1 — Unimerch):** Delrieu Clément (`69540460016`) & Carré Baptiste (`69540460014`)  
**Date of Exchange:** 29 November 2026  
**Primary Communication Channel:** Cross-Team Shared Project Channel (Discord / Teams / LINE)  

---

## 1. Outgoing Package Handoff (MoneyLogger $\rightarrow$ Team 1)

On 29 November 2026, the Product Team (Mathys & Ari) delivered the Sprint 1 UAT package to Team 1 (Clément & Baptiste) via the shared channel, with credentials supplied confidentially through the private course channel.

### 1.1 Outgoing Deliverables Checklist

* [x] **Tested Release Tag / Commit:** `v0.1.0-sprint1` (`5398affee8fdbd47302f97ea2fbed41198aaf1dd` on `main`)
* [x] **Deployed Service URL:** `https://sc3de6abc-4d7hbszvwq-as.a.run.app` (UI: `/overview`)
* [x] **Cloud Run Revision:** `sc3de6abc-00006-c8g` (`@sha256:9ac6484b74c3700dc96956d87bbfe87b3e82f2dfe465d35756f940a56ab03d22`)
* [x] **Scope Definition:** Sprint 1 (`F-01` to `F-07`, `SR-01`, `SR-02`). Explicitly excluded: Sprint 2/3 features (`F-08`–`F-17`).
* [x] **Executable UAT Suite:** [`docs/lab6/uat-cases.md`](./uat-cases.md) containing 5 standalone executable scenarios (`UAT-01` to `UAT-05`).
* [x] **Safe Handoff Instructions:** [`docs/lab6/handoff.md`](./handoff.md) containing account labels (`user1`, `user2`, `admin1`), data preconditions, sequence notes, and reset procedures.
* [x] **Private Credentials Transfer:** Delivered through private course handoff (no secrets in repository or PDF).

### 1.2 Team 1 Confirmation of Receipt

| Confirmation Item | Status | Verified By | Evidence Reference |
|---|---|---|---|
| Package & documentation received | ✅ Confirmed | Clément / Baptiste (T1) | `EV-A-04` (Chat screenshot) |
| Private credentials received | ✅ Confirmed | Clément / Baptiste (T1) | Private Course Channel |
| UAT cases understood without verbal assistance | ✅ Confirmed | Clément / Baptiste (T1) | `EV-A-04` (Chat log) |
| Successful test login with `user1`, `user2`, `admin1` | `⬜ TODO(human): Partner confirms test login` | Clément / Baptiste (T1) | `EV-A-04` |

---

## 2. Incoming Package Receipt (Unimerch $\rightarrow$ Team 2)

Team 2 (Mathys & Ari) received the Sprint 1 UAT handoff package from Team 1 for testing the **Unimerch** campus merchandise ordering platform.

### 2.1 Incoming Deliverables Checklist

* **Partner Repository:** `https://github.com/ShrekIsLife1/AttalHaterAccount` (branch `lab6-staging`)
* **Partner Deployed URL:** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` (Login: `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/login`)
* **Partner Tested Version:** `548ff0ee1e1952181a9dc1121053613a37517b31` (Cloud Run Revision 1, verified via `GET /api/version`; Sprint 1 Tag: `v0.1.0-sprint1` = `b011f66ff4a5dd891d441ba54d8089769c84af27`)
* **Partner Test Accounts (Labels Only):**
  - `customer1`: `customer1@example.com` (`CUSTOMER`)
  - `customer2`: `customer2@example.com` (`CUSTOMER`)
  - `operator1`: `operator1@example.com` (`OPERATOR`)
  *(Credentials received privately via course handoff channel — no secrets in Git).*
* **Partner UAT Cases Received:** [`docs/lab6/uat-cases.md`](https://github.com/ShrekIsLife1/AttalHaterAccount/blob/lab6-staging/docs/lab6/uat-cases.md)
  1. `UAT-01`: Multi-Item Order Placement with Server Pricing Verification (`AC-05`, `AC-06`, `AC-11`, `AC-18`)
  2. `UAT-02`: Input Boundaries, Zero-Stock & Inactive Item Protection (`AC-07`, `AC-08`, `AC-09`)
  3. `UAT-03`: Order Ownership Isolation & Role Segregation (`AC-03`, `AC-12`, `AC-13`, `AC-17`)
  4. `UAT-04`: Order State Machine, Duplicate-Accept Guard & Persistence (`AC-10`, `AC-14`, `AC-15`, `AC-16`)
  5. `UAT-05`: Authentication Boundaries, Session Invalidation & Back-Button Protection (`AC-01`, `AC-02`, `AC-04`)

### 2.2 Team 2 Readiness & Access Check on Partner App

| Account Label | Target Role | URL Tested | Login & Readiness Status | Tested By & Timestamp |
|---|---|---|---|---|
| `customer1` | Customer | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/login` | `PASS` (catalog loaded as `Alice Customer` — `EV-A-05`) | Ari (`69540460006`), `2026-12-03 17:24 ICT` |
| `customer2` | Customer | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/login` | `PASS` (verified during `UAT-03` — `EV-B-03a`) | Mathys (`69540460017`), `2026-12-03 18:35 ICT (12:35 CET)` |
| `operator1` | Operator | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/login` | `PASS` (`Incoming Orders Queue` loaded as `Dave Operator` — `EV-B-03c`) | Mathys (`69540460017`), `2026-12-03 18:24 ICT (12:24 CET)` |

*Unclear points / Clarifications:*  
UniMerch frontend uses tab-based React state rather than browser URL routing (`App.tsx`); per instruction/agreement, cross-customer isolation and RBAC endpoints (`/api/orders/:id`, `/api/operator/orders`, `/api/orders`) were verified directly via browser DevTools alongside UI transitions. No blocking ambiguities remaining.

---

## 3. Cross-Team Synchronization Schedule (Gates G1–G4)

The two teams (Ari, Mathys, Clément, Baptiste) mutually agreed on the following milestone schedule before the final submission deadline:

| Gate | Milestone | Description | Agreed Target Date & Time | Owner | Status |
|---|---|---|---|---|---|
| **Gate G1** | **Handoff Ready** | Mutual exchange of baseline versions, URLs, test cases, and private test credentials. Readiness confirmed. | **29 Nov 2026, 17:00 ICT** | Both Teams | ✅ Done / In Progress |
| **Gate G2** | **Findings Delivered** | Both teams complete manual UAT execution on partner apps. Defect reports filed in respective repositories with label `uat-defect`. | **30 Nov 2026, 18:00 ICT** | UAT Testers (T1 & T2) | 🟡 Scheduled |
| **Gate G3** | **Fixes Deployed** | Product teams triage findings, implement TDD RED/GREEN fixes, merge through PRs, and redeploy corrected revisions with smoke checks. | **01 Dec 2026, 20:00 ICT** | Product Teams (T1 & T2) | 🟡 Scheduled |
| **Gate G4** | **Retest & Final Decision** | Independent retest of corrected defects by UAT teams. Signing and exchange of final Sprint 1 UAT Acceptance Decisions. | **02 Dec 2026, 18:00 ICT** | UAT Testers (T1 & T2) | 🟡 Scheduled |

---

## 4. Evidence References

* **`EV-A-04`:** [EV-A-04_handoff_confirmation_chat.png](./evidence/EV-A-04_handoff_confirmation_chat.png) — Screenshot of cross-team communication channel showing package exchange, receipt confirmation, and milestone schedule agreement.
* **`EV-A-05`:** [EV-A-05_partner_readiness_access.png](./evidence/EV-A-05_partner_readiness_access.png) — Screenshot showing successful initial login to partner application (`Unimerch`) with test account.
