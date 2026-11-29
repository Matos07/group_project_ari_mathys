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

* **Partner Repository:** `⬜ TODO(human): https://github.com/clement-delrieu/unimerch (or partner repo URL)`
* **Partner Deployed URL:** `⬜ TODO(human): Partner deployed URL (e.g. https://unimerch-...run.app)`
* **Partner Tested Version:** `⬜ TODO(human): Partner commit hash / tag (e.g. v0.1.0-sprint1)`
* **Partner Test Accounts (Labels Only):** `customer1`, `customer2`, `operator1` (credentials received privately).
* **Partner UAT Cases Received:**
  1. Normal domain journey (Catalog $\rightarrow$ Order placement $\rightarrow$ Total calculation $\rightarrow$ My Orders)
  2. Business-rule / boundary case (Zero/negative quantity, out-of-stock rejection, stock balance invariant)
  3. Forbidden role / ownership case (Cross-customer order access denied, Customer denied Operator screen)
  4. State / persistence case (Order acceptance flow, reload & logout/login persistence)
  5. Auth cases (Generic error messages, session revocation)

### 2.2 Team 2 Readiness & Access Check on Partner App

| Account Label | Target Role | URL Tested | Login & Readiness Status | Tested By & Timestamp |
|---|---|---|---|---|
| `customer1` | Customer | `⬜ TODO(human): Partner Login URL` | `⬜ TODO(human): PASS / FAIL / BLOCKED` | Mathys (`69540460017`) / Ari (`69540460006`) |
| `customer2` | Customer | `⬜ TODO(human): Partner Login URL` | `⬜ TODO(human): PASS / FAIL / BLOCKED` | Mathys (`69540460017`) / Ari (`69540460006`) |
| `operator1` | Operator | `⬜ TODO(human): Partner Login URL` | `⬜ TODO(human): PASS / FAIL / BLOCKED` | Mathys (`69540460017`) / Ari (`69540460006`) |

*Unclear points / Clarifications:*  
`⬜ TODO(human): Note any written clarifications exchanged regarding Unimerch's test cases (or state "None — partner cases were clear and fully documented").`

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
