# CPE334 Lab 6 — Independent User Acceptance Testing and Defect Management

**Course:** CPE334 Software Engineering — Semester 1/2026  
**Product Team (T2 — Own App):** Ari (`69540460006`) & Mathys (`69540460017`)  
**Project / Theme:** MoneyLogger — Personal Money and Expense Logging System (Personal Finance)  
**Sprint 1 Scope:** `F-01` to `F-07`, `SR-01`, `SR-02` (excludes Sprint 2/3 features `F-08` to `F-17`)  
**Repository URL:** https://github.com/Matos07/group_project_ari_mathys  
**Tested Sprint 1 Commit / Tag:** `v0.1.0-sprint1` (`5398affee8fdbd47302f97ea2fbed41198aaf1dd` on `main`; Sprint 1 deliverable baseline `50e01c3` on `sprint1-staging`, deployed with Lab 5 Cloud Run infrastructure; Sprint 1 scope and contract unchanged)  
**Deployed URL & Revision:** https://sc3de6abc-4d7hbszvwq-as.a.run.app / `sc3de6abc-00006-c8g` (`@sha256:9ac6484b74c3700dc96956d87bbfe87b3e82f2dfe465d35756f940a56ab03d22`)  

**Partner / UAT Team (T1):** Delrieu Clément (`69540460016`), Carré Baptiste (`69540460014`)  
**Partner Product Tested by Your Team:** UniMerch Campus Store (https://github.com/ShrekIsLife1/AttalHaterAccount) — URL: https://s3c35c9bd-4d7hbszvwq-as.a.run.app — Tested Version: `548ff0ee1e1952181a9dc1121053613a37517b31` (Cloud Run Revision 1, confirmed via `GET /api/version`; Sprint 1 tag `v0.1.0-sprint1` = `b011f66ff4a5dd891d441ba54d8089769c84af27`)  
**Final Sprint 1 UAT Decision (for Your Product, by T1):** **Accepted** (2026-12-04 18:12 ICT — Delrieu Clément `69540460016` & Carré Baptiste `69540460014`, `EV-D-07`)  
**Final Sprint 1 UAT Decision (for Partner's Product, by T2):** **Accepted** (2026-12-04 — Ari `69540460006` & Mathys `69540460017`)  

---

## Table of Contents

| Section | Description | Page Range | Evidence IDs | Status |
|---|---|---|---|---|
| **Front Page & Version Table** | Identities, scope, baseline tag/commit, URL, version traceability | `1–2` | `EV-A-01`, `EV-A-02`, `EV-A-03` | ✅ done |
| **Part A** | UAT Preparation and Handoff (Product Team) | `3–13` | `EV-A-01`–`EV-A-03`, `UAT-01`–`UAT-05`, `EV-A-04`, `EV-A-05` | 🟡 partial (A.1, A.2, A.4 done; A.3 verification pending) |
| **Part B** | Independent Execution (UAT Team on Partner's Release) | `14–20` | `EV-B-01a`, `EV-B-01b`, `EV-B-02`, `EV-B-03a`, `EV-B-03c`, `EV-B-04b`, `EV-B-04c`, `EV-B-05`, `EV-B-05b` | ✅ done (`L6-05` & `L6-06` executed & spot-checked) |
| **Part C** | Defect Reporting and Triage (Outgoing & Received) | `21–22` | `EV-C-01`, `#73`–`#76` | ✅ done (`C.1 L6-07` & `C.2 L6-08` complete) |
| **Part D** | Resolution, RED/GREEN Regression, Redeploy & Retest | `23–27` | `EV-D-01`–`EV-D-07`, `EV-D-02_74`, `EV-D-04_76` | ✅ done (`#73`–`#76` fixed, `v0.1.1-sprint1-fix` deployed, both apps `Accepted`) |
| **Appendices** | Contract Excerpts, Contributions, AI Use, Limitations, Acceptance Record | `28–30` | — | ✅ done (Contract excerpts, Contributions, AI use, Known limitations) |

---

## Version Traceability Table

*(Status: ✅ done for L6-01 baseline; subsequent rows filled during defect/fix cycle)*

| Stage | Branch / Tag | Commit SHA | Deployed Cloud Run Revision | Notes |
|---|---|---|---|---|
| **Sprint 1 Baseline (L6-01)** | `main` / `v0.1.0-sprint1` | `5398affee8fdbd47302f97ea2fbed41198aaf1dd` | `sc3de6abc-00006-c8g` | Lab 5 deployed release of Sprint 1 (`50e01c3` + Cloud SQL/Cloud Run deployment fixes; Deploy demo run `45563442164`; Sprint 1 scope `F-01`–`F-07`, `SR-01`, `SR-02` unchanged) |
| **Defective Commit (if any)** | `main` / `v0.1.0-sprint1` | `5398affee8fdbd47302f97ea2fbed41198aaf1dd` | `sc3de6abc-00006-c8g` | Baseline release where `#73`–`#76` (`UAT-DEF-01`–`04`) were reproduced |
| **RED Test Commit** | `fix/73-valid-calendar-date`<br>`fix/74-null-allocation-400`<br>`fix/75-summary-date-range-error`<br>`fix/76-opening-balance-future-date` | `5c0902f` (`#73`)<br>`9bfc336` (`#74`)<br>`79a16c9` (`#75`)<br>`a045169` (`#76`) | — | `#73`: 5 failed; `#74`: 2 failed (`500` vs `400`); `#75`: 2 failed; `#76`: 2 failed (`201` vs `422` & missing `dateInput.max`) |
| **GREEN Fix + Regression** | `fix/73-valid-calendar-date`<br>`fix/74-null-allocation-400`<br>`fix/75-summary-date-range-error`<br>`fix/76-opening-balance-future-date`<br>`sprint1-staging` (`8d68ad2`) | `e2484bb` (`#73`)<br>`2f25da2` (`#74`)<br>`1639c52` (`#75`)<br>`b9d8f52` (`#76`)<br>`8d68ad2` (merged) | — | Combined `sprint1-staging`: `14` test files / `108` tests passed (`0` failed, `0` skipped) + `tsc` exit `0` |
| **Corrected Release** | `main` / `v0.1.1-sprint1-fix` | `ab578532cfece93d56f710c6548a1349ed5975b4` | `sha256:7fe363680ce9a7ed4521594803d3079dfc4ed1e8e0ddcbe3ebdb614d0ba54fb6` (`⬜ TODO(human): Cloud Run revision name`) | PR `#83` (`sprint1-staging` → `main`) merged & tagged `v0.1.1-sprint1-fix`; `deploy.yml` Success (`4m 27s`, `EV-D-05`); manual smoke check `PASS` (`EV-D-06`). |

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

### A.2 Executable UAT Case Suite (`L6-02`) — ✅ done

The complete executable specification is preserved in [`docs/lab6/uat-cases.md`](./uat-cases.md). The suite covers all critical implemented Sprint 1 features (`F-01` to `F-07`, `SR-01`, `SR-02`) and spans all four mandatory categories plus supporting security flows:

#### Summary of Executable Cases

| Case ID | Category | Primary Contract Ref | Purpose & Summary | Role | Expected Result & Arithmetic Proof |
|---|---|---|---|---|---|
| **`UAT-01`** | Normal Domain Journey | `F-03`, `F-04`, `F-05`, `F-06`, `F-07`, `BR-01`, `BR-02`, `BR-06`, `NFR-03`, `NFR-09`, `NFR-10` | Full normal flow: initial capital deposit, multi-line income receipt, multi-line expense payment, and exact balance/summary calculation | `user1` | **Main Bank Balance:** $+10\,000.00 + 2\,500.00 - 1\,200.00 = \mathbf{11\,300.00\text{ THB}}$.<br>**Summary Widget:** Income: **`2,500.00`**, Expenses: **`1,200.00`**, Net: **`+1,300.00 THB`**. All 3 transactions in history. |
| **`UAT-02`** | Business Rule / Boundary | `F-05`, `F-06`, `BR-01`, `BR-02`, `BR-07`, `BR-08`, `BR-09`, `BR-19`, `NFR-03`, `NFR-07` | Enforcement of allocation sum match, negative cash overdraft prevention, excessive loan repayment rejection, and future date denial | `user1` | **Rejected Operations:**<br>1. Line sum $\neq$ total $\rightarrow$ HTTP 422 `ALLOCATION_SUM_MISMATCH`.<br>2. Cash balance $< 0$ $\rightarrow$ HTTP 422 `INSUFFICIENT_FUNDS`.<br>3. Repayment $>$ debt $\rightarrow$ HTTP 422 `EXCESSIVE_REPAYMENT`.<br>4. Tomorrow's date $\rightarrow$ HTTP 422 `INVALID_TRANSACTION_DATE`.<br>**State Invariant:** Balances and transaction log unchanged. |
| **`UAT-03`** | Forbidden Role / Ownership | `F-01`, `F-02`, `F-03`, `F-07`, `BR-10`, `BR-16`, `NFR-01`, `NFR-08` | Enforcement of tenant data isolation (cross-user privacy) and prohibition of Administrator access to personal financial data | `user1`, `user2`, `admin1` | **Cross-User:** `user2` requesting `user1` account ID receives HTTP 404 `ACCOUNT_NOT_FOUND`.<br>**Administrator Denial:** `admin1` requesting `/overview` or `/api/accounts` receives HTTP 403 `FORBIDDEN_ADMIN_FINANCIAL_ACCESS`.<br>**Unauthenticated:** Direct access returns HTTP 401. |
| **`UAT-04`** | State / History / Persistence | `F-03`, `F-07`, `NFR-05`, `NFR-07`, `NFR-09`, `NFR-10` | Chronological order verification, line item expansion, and ledger durability across browser refresh, session cycle, and container restart | `user1` | Balances (`11,300.00 THB`) and history (3 transactions) completely identical after browser hard reload (`Ctrl+F5`), logout/login cycle, and Cloud Run scale-to-zero container restart (Cloud SQL persistence per NFR-07). |
| **`UAT-05`** | Auth & Account Lifecycle | `F-01`, `F-02`, `BR-17`, `BR-21`, `NFR-01`, `NFR-02`, `NFR-05` | Obscurity of login failure responses, cryptographic session cookie termination on logout, and administrative deactivation blocking login | `user1`, `user2`, `admin1` | Non-existent user and wrong password return identical generic message `"Invalid email or password"` (HTTP 401). Logout clears `sid` cookie. Disabled account rejected with generic message. |

*Review note:* Authored by Mathys (`69540460017`), dry-run verified by Ari (`69540460006`) on `https://sc3de6abc-4d7hbszvwq-as.a.run.app`. Expected values are explicitly stated with full arithmetic proofs; negative cases specify zero-alteration invariants.

### A.3 Safe Handoff Package (`L6-03`) — 🟡 partial

Full handoff instructions are maintained in [`docs/lab6/handoff.md`](./handoff.md).

#### Safe Test Accounts (No Secrets in Git or PDF)
Passwords are shared **privately** via the course handoff channel.

| Account Label | Email | Role | Purpose in UAT |
|---|---|---|---|
| `user1` | `demo.user1@example.test` | `USER` | Normal journey (`UAT-01`), business-rule/boundary (`UAT-02`), persistence (`UAT-04`) |
| `user2` | `demo.user2@example.test` | `USER` | Cross-user isolation (`UAT-03`), admin deactivation target (`UAT-05`) |
| `admin1` | `demo.admin@example.test` | `ADMINISTRATOR` | Admin user management (`UAT-05`), financial endpoint denial (`UAT-03`) |

#### Data Setup & Reset / Cleanup Procedure
- **Seeded Synthetic Data (`prisma/seed.ts`):** `user1` and `user2` each start with 10 default accounts (`Wallet`, `Main Bank Account`, `Credit Card`, `Personal Loan`, `Salary`, `Interest`, `Dining`, `Groceries`, `Electricity`, `Telecom`) at `0.00 THB`; `admin1` holds no financial accounts (`BR-16`).
- **Case Sequence:** `UAT-01` → `UAT-04` run sequentially on `user1`; `UAT-02`, `UAT-03`, and `UAT-05` are independent.
- **Reset / Cleanup:**
  - *Between cases:* Log out between account switches (or use separate incognito windows); re-enable `user2` at the end of `UAT-05`.
  - *Full DB reset between UAT rounds:* Sprint 1 transactions are immutable (`BR-19`). Product Team resets the demo DB and re-runs the `sc3de6abc-migrate` Cloud Run job (`npx prisma migrate deploy && npm run seed`) or `npm run seed` locally.
- **Known Limitations & Contact:** Sprint 2/3 (`F-08`–`F-17`) out of scope; Cloud Run cold start (`min-instances = 0`). Contact: Ari (`69540460006`) & Mathys (`69540460017`) via shared chat channel (target response: < 2h daytime ICT).
- **Verification:**
  - `⬜ TODO(human): Mathys logs in with user1, user2, and admin1 on the deployed app to confirm preconditions match.`
  - `⬜ TODO(human): Mathys verifies the reset/cleanup procedure at least once and records evidence EV-A-04.`

### A.4 Handoff Exchange & Readiness Confirmation (`L6-04`) — ✅ done

Full coordination protocol and log are maintained in [`docs/lab6/handoff-exchange.md`](./handoff-exchange.md).

#### 1. Outgoing Package Handoff Log (MoneyLogger $\rightarrow$ Team 1 Unimerch)
- **Date & Channel:** 29 November 2026 via Cross-Team Shared Project Channel.
- **Transmitted Baseline:**
  - Tag / Commit: `v0.1.0-sprint1` (`5398affee8fdbd47302f97ea2fbed41198aaf1dd` on `main`)
  - Deployed Cloud Run URL: `https://sc3de6abc-4d7hbszvwq-as.a.run.app` (`sc3de6abc-00006-c8g`)
  - Scope: Sprint 1 (`F-01` to `F-07`, `SR-01`, `SR-02`); Sprint 2/3 excluded
  - Test Suite: [`docs/lab6/uat-cases.md`](./uat-cases.md) (`UAT-01` to `UAT-05`)
  - Handoff Package: [`docs/lab6/handoff.md`](./handoff.md) (accounts `user1`, `user2`, `admin1`, reset procedure)
  - Credentials: Transferred privately via secure course channel (no secrets in repository or PDF).
- **Confirmation from Team 1:** Received and confirmed by Clément Delrieu / Baptiste Carré (`EV-A-04`).

#### 2. Incoming Package Receipt (Unimerch $\rightarrow$ Team 2 MoneyLogger)
- **Partner Project:** UniMerch Campus Store (Campus merchandise ordering platform)
- **Partner Repository:** https://github.com/ShrekIsLife1/AttalHaterAccount
- **Partner Deployed URL:** https://s3c35c9bd-4d7hbszvwq-as.a.run.app
- **Partner Tested Version:** `548ff0ee1e1952181a9dc1121053613a37517b31` (Cloud Run Revision 1, verified via `GET /api/version`; Sprint 1 tag `v0.1.0-sprint1` = `b011f66ff4a5dd891d441ba54d8089769c84af27`)
- **Partner Account Labels:** `customer1`, `customer2`, `operator1` (passwords received privately)
- **Readiness Verification (`EV-A-05`):**
  - `customer1` login: `PASS` (verified by Ari `2026-12-03 17:24 ICT`, catalog loaded as `Alice Customer` — `EV-A-05`)
  - `customer2` login: `PASS` (verified by Mathys `2026-12-03 18:35 ICT / 12:35 CET` during `UAT-03` — `EV-B-03a`)
  - `operator1` login: `PASS` (verified by Mathys `2026-12-03 18:24 ICT / 12:24 CET`, `Incoming Orders Queue` loaded as `Dave Operator` — `EV-B-03c`)
  - Ambiguities/Questions: UniMerch frontend uses tab-based React state rather than browser URL routing (`App.tsx`); per instruction/agreement, cross-customer isolation and RBAC endpoints (`/api/orders/:id`, `/api/operator/orders`, `/api/orders`) were verified directly via browser DevTools alongside UI transitions. No blocking ambiguities remaining.

#### 3. Cross-Team Synchronization Milestone Schedule (Gates G1–G4)

| Gate | Milestone | Description | Target Date & Time (ICT) | Status |
|---|---|---|---|---|
| **Gate G1** | **Handoff Ready** | Package exchange, account access verified, execution schedule agreed | **29 Nov 2026, 17:00** | ✅ Done |
| **Gate G2** | **Findings Delivered** | Independent UAT executed; defect issues logged in partner repo (`uat-defect`) | **30 Nov 2026, 18:00** | ✅ Done (`2026-12-04`, `EV-C-01`) |
| **Gate G3** | **Fixes Deployed** | Defect triage, RED/GREEN fix PRs merged, redeployment & smoke checks | **01 Dec 2026, 20:00** | ✅ Done (`2026-12-04`, `v0.1.1-sprint1-fix` / `ab57853`) |
| **Gate G4** | **Retest & Decision** | Retest of corrected releases; final Sprint 1 UAT decisions signed and exchanged | **02 Dec 2026, 18:00** | ✅ Done (`2026-12-04 18:12 ICT`, `EV-D-07`) |

*Evidence References:*
- `EV-A-04`: [EV-A-04_handoff_confirmation_chat.png](./evidence/EV-A-04_handoff_confirmation_chat.png) — Cross-team chat exchange confirming handoff package receipt and schedule.
- `EV-A-05`: [EV-A-05_partner_readiness_access.png](./evidence/EV-A-05_partner_readiness_access.png) — Initial successful login to partner application (`Unimerch`).

---

## Part B — Independent Execution (Your Team as UAT Team on Unimerch)

*(Status: ✅ done — `L6-05` executed manually by Ari, `L6-06` executed manually by Mathys, both peer spot-checked. Never copy expected results into Actual Result.)*

### B.1 Execution Log
| Case ID | Category | Tester Name(s) | Date / Time (ICT) | Tested Version / Revision | Inputs Used | Actual Result | Status (`PASS`/`FAIL`/`BLOCKED`) | Evidence ID |
|---|---|---|---|---|---|---|---|---|
| **`UAT-01`** | Normal Domain Journey | Ari (`69540460006`) — Team 2 *(MANUAL)* | `2026-12-03 17:25` | `548ff0e` (Rev 1) | `customer1@example.com`; `2 × UniMerch Classic Hoodie` (`฿590.00`), `1 × UniMerch Heritage T-Shirt` (`฿290.00`); follow-up re-check `1 × T-Shirt` | Order `#4` created with badge `PLACED` at `03/12/2026 17:25:20`; server displayed line totals `฿1,180.00` + `฿290.00` and Authoritative Order Total `฿1,470.00`. Hoodie stock decremented `25 → 23` (`-2`). T-Shirt stock showed `49 → 47` after Order `#4` (concurrent shared-DB activity suspected); follow-up `1 ×` T-Shirt order (`Order #5`) decremented `47 → 46` (`-1`). | `PASS` | `EV-B-01a`, `EV-B-01b` |
| **`UAT-02`** | Business Rule / Boundary | Ari (`69540460006`) — Team 2 *(MANUAL)* | `2026-12-03 17:33` | `548ff0e` (Rev 1) | Qty `< 1` (`0`) and `> 10` (`11`); inspected `Metal Ballpoint Pen Set` (`Out of Stock`) & `Vintage Canvas Tote Bag` (inactive) | Quantity field could not go below `1` or above `10`; no invalid order created. `Metal Ballpoint Pen Set` displayed `Out of Stock` with disabled `Unavailable` button. `Vintage Canvas Tote Bag` did not appear in catalog. Stocks remained unchanged (`Hoodie: 23`, `T-Shirt: 46`). | `PASS` | `EV-B-02` |
| **`UAT-05`** | Authentication Lifecycle | Ari (`69540460006`) — Team 2 *(MANUAL)* | `2026-12-03 17:34`–`17:40` | `548ff0e` (Rev 1) | Click `Sign Out` → browser Back button; submit `customer1@example.com` with wrong password and unknown `fakeEmail@gmail.fr` on `/login` | Clicking browser Back after `Sign Out` navigated back to browser home page without restoring session or exposing private data. Both wrong password for `customer1@example.com` and unknown `fakeEmail@gmail.fr` displayed identical red alert `"Invalid email or password"`. | `PASS` | `EV-B-05`, `EV-B-05b` |
| **`UAT-03`** | Forbidden Role / Ownership | Mathys (`69540460017`) — Team 2 *(MANUAL)* | `2026-12-03 18:24`–`18:35` (`12:24`–`12:35 CET`) | `548ff0e` (Rev 1) | `customer2@example.com` accessing `Order #4` (`/api/orders/4`) and operator queue (`/api/operator/orders`); `operator1@example.com` (`Dave Operator`) attempting `POST /api/orders` (`productId: 1`, `quantity: 1`) | Direct URL navigation stayed on the SPA tab view (no client URL router; ignored per instruction). Via authenticated browser console, `customer2` received `HTTP 404 (Not Found)` `{"error":"Order not found"}` for `/api/orders/4` with zero metadata leakage, and `HTTP 403 (Forbidden)` `{"error":"Forbidden: insufficient permissions"}` for `/api/operator/orders`. `operator1` saw only `Incoming Orders Queue` (no purchase UI) and `POST /api/orders` returned `HTTP 403 (Forbidden)` `{"error":"Forbidden: insufficient permissions"}`. | `PASS` | `EV-B-03a`, `EV-B-03c` |
| **`UAT-04`** | State / History / Persistence | Mathys (`69540460017`) — Team 2 *(MANUAL)* | `2026-12-03 18:36`–`19:55` (`12:36`–`13:55 CET`) | `548ff0e` (Rev 1) | `operator1@example.com` accepting `Order #4` (`฿1,470.00`), duplicate `PATCH /api/operator/orders/4/accept`, then `customer1@example.com` re-login + `Ctrl+F5` refresh on `Order #4` | Clicking `Accept` transitioned `Order #4` from `PLACED` to `ACCEPTED` at `03/12/2026 18:36:11 ICT` (`12:36:11 CET`) and removed it from the pending queue. Duplicate `PATCH /api/operator/orders/4/accept` returned `HTTP 409 (Conflict)` `{"error":"Order cannot be accepted from current status (ACCEPTED). Order is already accepted or finalized."}`. After re-login as `customer1` and refresh, `Order #4` persisted with green `ACCEPTED` badge, `2 × Hoodie` (`฿1,180.00`), `1 × T-Shirt` (`฿290.00`), and `Authoritative Order Total: ฿1,470.00`. | `PASS` | `EV-B-04b`, `EV-B-04c` |

### B.2 Selected Execution Evidence
- **`EV-B-01a` (`UAT-01`, MANUAL):** [EV-B-01a_UAT-01_order-4-placed.png](./evidence/EV-B-01a_UAT-01_order-4-placed.png)
  - **Action:** Logged in as `customer1@example.com`, added `2 × UniMerch Classic Hoodie` and `1 × UniMerch Heritage T-Shirt`, and submitted order (`2026-12-03 17:25:20 ICT`, commit `548ff0ee1e1952181a9dc1121053613a37517b31`, Revision 1).
  - **Expected:** Server creates order in `PLACED` state with total `2 × 590.00 + 1 × 290.00 = ฿1,470.00`.
  - **Actual:** `Order #4` created with status `PLACED`, line totals `฿1,180.00` and `฿290.00`, Authoritative Order Total `฿1,470.00`.
- **`EV-B-01b` (`UAT-01`, MANUAL):** [EV-B-01b_UAT-01_catalog-stock-after.png](./evidence/EV-B-01b_UAT-01_catalog-stock-after.png)
  - **Action:** Returned to `/catalog` after Order `#4` (`2026-12-03 17:25 ICT`, Revision 1).
  - **Expected:** Hoodie stock drops by `2` (`25 → 23`) and T-Shirt stock drops by `1`.
  - **Actual:** `UniMerch Classic Hoodie` showed `In Stock (23)` (`25 → 23`); `UniMerch Heritage T-Shirt` showed `In Stock (47)` (from `49` in `EV-A-05`; follow-up `1 ×` re-check `Order #5` decremented `47 → 46`, confirming `-1` decrement behavior).
- **`EV-B-02` (`UAT-02`, MANUAL):** [EV-B-02_UAT-02_boundary-and-unchanged-stock.png](./evidence/EV-B-02_UAT-02_boundary-and-unchanged-stock.png)
  - **Action:** Tested quantity bounds (`< 1` and `> 10`), checked out-of-stock item `Metal Ballpoint Pen Set`, and verified inactive item `Vintage Canvas Tote Bag` absence (`2026-12-03 17:33 ICT`, Revision 1).
  - **Expected:** Quantities outside `1–10` rejected; out-of-stock disabled; inactive hidden; stocks and orders unchanged.
  - **Actual:** Input did not allow `< 1` or `> 10`; `Metal Ballpoint Pen Set` showed `Out of Stock` with disabled `Unavailable` button; `Vintage Canvas Tote Bag` absent; stocks unchanged (`Hoodie: 23`, `T-Shirt: 46`).
- **`EV-B-03a` (`UAT-03`, MANUAL):** [EV-B-03a_UAT-03_cross-customer-404-and-operator-403.png](./evidence/EV-B-03a_UAT-03_cross-customer-404-and-operator-403.png)
  - **Action:** Logged in as `customer2@example.com`, invoked `GET /api/orders/4` (belonging to `customer1`) and `GET /api/operator/orders` from browser console (`2026-12-03 18:35 ICT / 12:35 CET`, commit `548ff0e`, Revision 1).
  - **Expected:** Cross-customer order returns `404` with zero metadata leakage; operator queue returns `403`.
  - **Actual:** `GET /api/orders/4` returned `404 (Not Found)` `{"error":"Order not found"}`; `GET /api/operator/orders` returned `403 (Forbidden)` `{"error":"Forbidden: insufficient permissions"}`.
- **`EV-B-03c` (`UAT-03`, MANUAL):** [EV-B-03c_UAT-03_operator-denied-order.png](./evidence/EV-B-03c_UAT-03_operator-denied-order.png)
  - **Action:** Logged in as `operator1@example.com` (`Dave Operator`), inspected UI navigation/views and invoked `POST /api/orders` with `{ items: [{ productId: 1, quantity: 1 }] }` (`2026-12-03 18:24 ICT / 12:24 CET`, commit `548ff0e`, Revision 1).
  - **Expected:** Operator cannot create customer orders (`HTTP 403 Forbidden`) and sees only Operator views.
  - **Actual:** UI displayed `Incoming Orders Queue` with no customer purchase tab/buttons; `POST /api/orders` returned `403 (Forbidden)` `{"error":"Forbidden: insufficient permissions"}`.
- **`EV-B-04b` (`UAT-04`, MANUAL):** [EV-B-04b_UAT-04_double-accept-409.png](./evidence/EV-B-04b_UAT-04_double-accept-409.png)
  - **Action:** After accepting `Order #4` as `operator1@example.com` (`18:36:11 ICT / 12:36:11 CET`), issued duplicate `PATCH /api/operator/orders/4/accept` (`2026-12-03 18:37 ICT / 12:37 CET`, commit `548ff0e`, Revision 1).
  - **Expected:** Duplicate acceptance rejected with `HTTP 409 Conflict`; status and timestamps remain unchanged.
  - **Actual:** Server returned `409 (Conflict)` `{"error":"Order cannot be accepted from current status (ACCEPTED). Order is already accepted or finalized."}`.
- **`EV-B-04c` (`UAT-04`, MANUAL):** [EV-B-04c_UAT-04_customer-persistence-accepted.png](./evidence/EV-B-04c_UAT-04_customer-persistence-accepted.png)
  - **Action:** Signed out from `operator1`, re-logged in as `customer1@example.com` (`Alice Customer`), refreshed (`Ctrl+F5`), and opened `Order #4` detail view (`2026-12-03 19:55 ICT / 13:55 CET`, commit `548ff0e`, Revision 1).
  - **Expected:** `Order #4` persists as `ACCEPTED` with exact snapshot prices and total `฿1,470.00`.
  - **Actual:** `Order #4` rendered green badge `ACCEPTED`, `Placed on: 03/12/2026 11:25:20` (`CET`), `Accepted on: 03/12/2026 12:36:11` (`CET`), `UniMerch Classic Hoodie` (`฿590.00 × 2 = ฿1,180.00`), `UniMerch Heritage T-Shirt` (`฿290.00 × 1 = ฿290.00`), and `Authoritative Order Total: ฿1,470.00`.
- **`EV-B-05` (`UAT-05`, MANUAL):** [EV-B-05_UAT-05_auth-error-and-logout.png](./evidence/EV-B-05_UAT-05_auth-error-and-logout.png)
  - **Action:** Signed out, clicked browser Back button, then attempted sign-in on `/login` with wrong password for `customer1@example.com` (`2026-12-03 17:34 ICT`, Revision 1).
  - **Expected:** Browser Back reveals no private data; invalid credentials show generic `"Invalid email or password"` error.
  - **Actual:** Back returned to browser home page with no session/private data; `/login` displayed `"Invalid email or password"`.
- **`EV-B-05b` (`UAT-05`, MANUAL):** [EV-B-05b_UAT-05_unknown-email-error.png](./evidence/EV-B-05b_UAT-05_unknown-email-error.png)
  - **Action:** Attempted sign-in on `/login` with unknown email `fakeEmail@gmail.fr` (`2026-12-03 17:40 ICT`, Revision 1).
  - **Expected:** Same generic `"Invalid email or password"` error message as wrong password for existing email.
  - **Actual:** `/login` displayed identical red alert `"Invalid email or password"`.
- **Reviewer Spot-Check (`L6-05`):** Mathys (`69540460017`) reviewed Ari's `L6-05` records and independently spot-checked `Order #4` (`UAT-01`) as `customer1` in `EV-B-04c` (confirmed snapshot unit prices `฿590.00` / `฿290.00`, quantities `2` / `1`, and total `฿1,470.00`).
- **Reviewer Spot-Check (`L6-06`):** Ari (`69540460006`) reviewed Mathys's `L6-06` records and independently spot-checked `Order #4` as `customer1@example.com` on `2026-12-04 15:32 ICT`, confirming `ACCEPTED` status persists.

---

## Part C — Defect Reporting and Triage

### C.1 Outgoing Defect Reports (`L6-07` — T2 Reporting on Unimerch) — ✅ done

**No findings — all 5 partner Sprint 1 UAT cases (`UAT-01` to `UAT-05`) passed** on UniMerch Campus Store (`https://s3c35c9bd-4d7hbszvwq-as.a.run.app`, commit `548ff0ee1e1952181a9dc1121053613a37517b31`, Cloud Run Revision 1; Sprint 1 tag `v0.1.0-sprint1` = `b011f66ff4a5dd891d441ba54d8089769c84af27`). No `uat-defect` GitHub Issues were opened against `https://github.com/ShrekIsLife1/AttalHaterAccount`.

*Supporting Execution Summary (see Part B.1 & B.2 for full details and evidence):*

| Case ID | Tester | Tested Version | Outcome | Supporting Evidence |
|---|---|---|---|---|
| `UAT-01` | Ari (`69540460006`) | `548ff0e` (Rev 1) | `PASS` (no defect; initial concurrent `-1` on T-Shirt did not reproduce on `Order #5` re-check) | `EV-B-01a`, `EV-B-01b` |
| `UAT-02` | Ari (`69540460006`) | `548ff0e` (Rev 1) | `PASS` | `EV-B-02` |
| `UAT-03` | Mathys (`69540460017`) | `548ff0e` (Rev 1) | `PASS` | `EV-B-03a`, `EV-B-03c` |
| `UAT-04` | Mathys (`69540460017`) | `548ff0e` (Rev 1) | `PASS` | `EV-B-04b`, `EV-B-04c` |
| `UAT-05` | Ari (`69540460006`) | `548ff0e` (Rev 1) | `PASS` | `EV-B-05`, `EV-B-05b` |

- **Gate G2 Partner Notification (`EV-C-01`):** [EV-C-01_gate-g2-mutual-confirmation.jpg](./evidence/EV-C-01_gate-g2-mutual-confirmation.jpg) — On `2026-12-04 15:29–15:31 ICT`, Team 1 (`Shmerk`) confirmed all 5 MoneyLogger cases (`UAT-01`–`UAT-05`) passed with `0` defects (`v0.1.0-sprint1` / `5398aff` / `sc3de6abc-00006-c8g`), and Team 2 (`cirak`) notified Team 1 that all 5 UniMerch cases (`UAT-01`–`UAT-05`) passed with `0` defects (`548ff0e` / Rev 1).

### C.2 Triage of Received Findings (`L6-08` — T2 Triaging T1's Findings on MoneyLogger) — ✅ done

On `2026-12-04`, Team 1 (`Baptiste Carré` & `Clément Delrieu`) reported **5/5 UAT cases (`UAT-01`–`UAT-05`) passed** and filed **4 exploratory Minor defect reports** (`#73`–`#76`) against MoneyLogger (`v0.1.0-sprint1` / `5398aff` / `sc3de6abc-00006-c8g`). All 4 were reproduced against the specification/source and **accepted** for RED → GREEN → redeploy resolution (so `L6-14` controlled exercise is not needed).

| Issue ID | Reporter (UAT Team) | Linked Case / Req | Classification | Severity | Reason Tied to Sprint 1 Contract | Owner | Fix Status & Disposition |
|---|---|---|---|---|---|---|---|
| **`#73` (`UAT-DEF-01`)** | Baptiste Carré (`69540460014`) & Clément Delrieu (`69540460016`) | `BR-09`, `F-04`–`F-07`, Exploratory `UAT-02` | `Accepted Defect` | `Minor` | `F-05`/`F-06`/`F-07` require valid calendar dates (`YYYY-MM-DD`). `Date.parse("2026-02-30")` overflows to `2026-03-02` instead of returning `400 INVALID_DATE`. | Ari | Accepted — fixing via `L6-09` / `L6-10` (`fix/73-valid-calendar-date`) |
| **`#74` (`UAT-DEF-02`)** | Baptiste Carré (`69540460014`) & Clément Delrieu (`69540460016`) | `F-05`, `F-06`, `D-15`, `NFR-08` | `Accepted Defect` | `Minor` | `D-15` requires `400 Bad Request` on malformed input; `allocations: [null]` dereferences `a.targetAccountId` and throws unhandled `500 INTERNAL_SERVER_ERROR`. | Mathys | Accepted — fixing via `L6-09` / `L6-10` (`fix/74-null-allocation-400`) |
| **`#75` (`UAT-DEF-03`)** | Baptiste Carré (`69540460014`) & Clément Delrieu (`69540460016`) | `NFR-10`, `F-07` (`FR-22`) | `Accepted Defect` | `Minor` | `NFR-10` requires validation and visible error states on all Sprint 1 screens; `fetchSummary()` in `overviewHtml.ts` executes `if (!res.ok) return;` and hides `400 INVALID_DATE_RANGE`. | Ari | Accepted — fixing via `L6-09` / `L6-10` (`fix/75-summary-date-range-error`) |
| **`#76` (`UAT-DEF-04`)** | Baptiste Carré (`69540460014`) & Clément Delrieu (`69540460016`) | `BR-09`, `F-04` | `Accepted Defect` | `Minor` | `BR-09` forbids future transaction dates; `/api/transactions/opening-balance` and `openOpeningBalanceModal()` omit the `date > today` / `max = today` validation. | Mathys | Accepted — fixing via `L6-09` / `L6-10` (`fix/76-opening-balance-future-date`) |

- **Minor-Limitation Candidates:** None — Team 2 elected to fix all 4 Minor defects via `L6-09`–`L6-11` for Team 1 retest (`L6-12`).
- **Reviewer Check (`L6-08`):** Mathys (`69540460017`) reviewed PR `#77` (`L6-08`) and verified all 4 partner defect reports (`#73`–`#76`) were accepted against the Sprint 1 contract (none dismissed as enhancement).

---

## Part D — Resolution, RED/GREEN Regression, and Independent Retest

### D.1 RED → GREEN Automated Regression Evidence (`L6-09`–`L6-11`) — ✅ done

#### Defect 1: `#73` (`UAT-DEF-01`) — Non-existent calendar dates bypass validation (`BR-09`)
- **Branch:** `fix/73-valid-calendar-date` (Author: Ari `69540460006`, Reviewer: Mathys `69540460017`)
- **Test File & Test IDs:** [`tests/regression/def73_invalid_calendar_date.test.ts`](../../tests/regression/def73_invalid_calendar_date.test.ts) — 5 tests covering `POST /api/transactions/payment` (`2026-02-30`), `POST /api/transactions/receipt` (`2026-04-31`), `POST /api/transactions/opening-balance` (`2026-02-30`), and `GET /api/summary/income-expense` (`fromDate=2026-02-30`, `toDate=2026-04-31`).
- **Command:** `npx vitest run tests/regression/def73_invalid_calendar_date.test.ts`
- **RED Output (`5c0902f7d3b4567dc024b934bfabb1303abd8b72`, [`EV-D-01`](./evidence/EV-D-01_def73_red-test.txt)):**
  ```text
  ❯ tests/regression/def73_invalid_calendar_date.test.ts (5 tests | 5 failed) 102ms
    × POST /api/transactions/payment rejects impossible date 2026-02-30 with 400 INVALID_DATE → expected 404 to be 400
    × POST /api/transactions/receipt rejects impossible date 2026-04-31 with 400 INVALID_DATE → expected 404 to be 400
    × POST /api/transactions/opening-balance rejects impossible date 2026-02-30 with 400 INVALID_DATE → expected 404 to be 400
    × GET /api/summary/income-expense rejects impossible fromDate=2026-02-30 with 400 INVALID_DATE → expected 200 to be 400
    × GET /api/summary/income-expense rejects impossible toDate=2026-04-31 with 400 INVALID_DATE → expected 200 to be 400
  ```
- **Relevant Code Diff (`e2484bb6dcf133ddf9eba483f0b335e1937fc248`):**
  Added shared [`src/utils/dateValidation.ts`](../../src/utils/dateValidation.ts) (`isValidCalendarDate`) and replaced `!dateRegex.test(...) || isNaN(Date.parse(...))` in [`src/routes/transactions.ts`](../../src/routes/transactions.ts) and [`src/routes/summary.ts`](../../src/routes/summary.ts):
  ```ts
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
  ```
- **GREEN Output (`e2484bb6dcf133ddf9eba483f0b335e1937fc248`, [`EV-D-02`](./evidence/EV-D-02_def73_green-test.txt)):**
  ```text
  ✓ tests/regression/def73_invalid_calendar_date.test.ts (5 tests) 65ms — 5 passed, 0 failed, 0 skipped
  ✓ tests/domain/ledger.test.ts (22 tests) 7ms — 22 passed, 0 failed, 0 skipped
  npm run build (tsc) — exited 0
  ```
- **PR Review & CI / Redeployment Smoke Check:** Reviewed by Mathys and merged as PR `#78` into `sprint1-staging`.

#### Defect 2: `#74` (`UAT-DEF-02`) — Null/malformed `allocations` entry causes `500` instead of `400` (`D-15`)
- **Branch:** `fix/74-null-allocation-400` (Author: Mathys `69540460017`, Reviewer: Ari `69540460006`, PR `#80` merged)
- **Test File & Test IDs:** [`tests/transactions/receipt.test.ts`](../../tests/transactions/receipt.test.ts) & [`tests/transactions/payment.test.ts`](../../tests/transactions/payment.test.ts) — `rejects null or non-object allocation entries with 400 INVALID_INPUT instead of 500 (#74)`.
- **Command:** `npx vitest run tests/transactions/receipt.test.ts tests/transactions/payment.test.ts`
- **RED Output (`9bfc336ca08806f25333a390268213af67093214`, [`EV-D-02_74`](./evidence/EV-D-02_74_red-green.txt)):**
  ```text
  ❯ Test Files 2 failed (2) | Tests 2 failed | 24 passed (26)
    × payment.test.ts > rejects null or non-object allocation entries with 400 INVALID_INPUT instead of 500 (#74) → expected 500 to be 400
    × receipt.test.ts > rejects null or non-object allocation entries with 400 INVALID_INPUT instead of 500 (#74) → expected 500 to be 400
  ```
- **Relevant Code Diff (`2f25da2` in [`src/routes/transactions.ts`](../../src/routes/transactions.ts)):**
  Added shared helper `hasValidAllocationEntries(allocations)` checking `Array.isArray(allocations) && allocations.length > 0` and verifying every element is a non-null plain object with a non-empty string `targetAccountId`, returning `400 INVALID_INPUT` in both `POST /api/transactions/receipt` and `POST /api/transactions/payment`.
- **GREEN Output (`2f25da2`, [`EV-D-02_74`](./evidence/EV-D-02_74_red-green.txt)):**
  `Test Files 2 passed (2) | Tests 26 passed (26)`; full regression (`npm test; npm run build`): `12` files / `100` tests passed + `tsc` exit `0`.
- **PR Review & CI:** Reviewed by Ari and merged as PR `#80` into `sprint1-staging`.

#### Defect 3: `#75` (`UAT-DEF-03`) — Period Summary UI swallows `400 INVALID_DATE_RANGE` (`NFR-10`)
- **Branch:** `fix/75-summary-date-range-error` (Author: Ari `69540460006`, Reviewer: Mathys `69540460017`)
- **Test File & Test IDs:** [`tests/regression/def75_summary_date_range_error.test.ts`](../../tests/regression/def75_summary_date_range_error.test.ts) — 2 tests verifying `#summaryError` exists in `overviewHtml` and surfaces `fromDate cannot be after toDate` when `/api/summary/income-expense` returns `400 INVALID_DATE_RANGE`.
- **Command:** `npx vitest run tests/regression/def75_summary_date_range_error.test.ts tests/domain/ledger.test.ts`
- **RED Output (`79a16c90b430099919f183a42edd9b9b6a1c9dbb`, [`EV-D-03`](./evidence/EV-D-03_def75_red-test.txt)):**
  ```text
  ❯ tests/regression/def75_summary_date_range_error.test.ts (2 tests | 2 failed) 17ms
    × renders a #summaryError element in the Period Summary section → expected ... to contain 'id="summaryError"'
    × displays error message when API returns 400 INVALID_DATE_RANGE instead of silently ignoring → expected 'none' not to be 'none'
  ```
- **Relevant Code Diff (`1639c52216b247be4ec30aff13e2a8b3578a8d15`):**
  Added `<div id="summaryError" class="alert-error" ...>` in [`src/views/overviewHtml.ts`](../../src/views/overviewHtml.ts) and updated `fetchSummary()` to display `errData.error.message` instead of silently returning on `!res.ok`.
- **GREEN Output (`1639c52216b247be4ec30aff13e2a8b3578a8d15`, [`EV-D-04`](./evidence/EV-D-04_def75_green-test.txt)):**
  ```text
  ✓ tests/regression/def75_summary_date_range_error.test.ts (2 tests) 8ms — 2 passed, 0 failed, 0 skipped
  ✓ tests/domain/ledger.test.ts (22 tests) 5ms — 22 passed, 0 failed, 0 skipped
  ✓ tests/regression/def73_invalid_calendar_date.test.ts (5 tests) 59ms — 5 passed, 0 failed, 0 skipped
  npm run build (tsc) — exited 0
  ```
- **PR Review & CI / Redeployment Smoke Check:** Reviewed by Mathys and merged as PR `#79` into `sprint1-staging`.

#### Defect 4: `#76` (`UAT-DEF-04`) — Opening balance omits `BR-09` future date validation and modal `max=today`
- **Branch:** `fix/76-opening-balance-future-date` (Author: Mathys `69540460017`, Reviewer: Ari `69540460006`, PR `#81` merged)
- **Test File & Test IDs:** [`tests/transactions/openingBalance.test.ts`](../../tests/transactions/openingBalance.test.ts) — `rejects future date on opening balance with 422 FUTURE_DATE_DISALLOWED (BR-09, #76)` & `serves overview page containing the opening balance UI modal and controls`.
- **Command:** `npx vitest run tests/transactions/openingBalance.test.ts`
- **RED Output (`a0451690f6d94c61f4ef1cc008b5517f6ea01671`, [`EV-D-04_76`](./evidence/EV-D-04_76_red-green.txt)):**
  ```text
  ❯ tests/transactions/openingBalance.test.ts (10 tests | 2 failed)
    × rejects future date on opening balance with 422 FUTURE_DATE_DISALLOWED (BR-09, #76) → expected 201 to be 422
    × serves overview page containing the opening balance UI modal and controls → expected 'function openOpeningBalanceModal...' to contain 'dateInput.max'
  ```
- **Relevant Code Diff (`b9d8f52` in [`src/routes/transactions.ts`](../../src/routes/transactions.ts) & [`src/views/overviewHtml.ts`](../../src/views/overviewHtml.ts)):**
  Added future-date check (`dateStr > today` $\rightarrow$ `422 FUTURE_DATE_DISALLOWED`) in `POST /api/transactions/opening-balance` and `dateInput.max = today;` in `openOpeningBalanceModal()`.
- **GREEN Output (`b9d8f52`, [`EV-D-04_76`](./evidence/EV-D-04_76_red-green.txt)):**
  `Test Files 1 passed (1) | Tests 10 passed (10)`; combined `sprint1-staging` (`8d68ad2`) full regression (`npm test; npm run build`): **`14` test files / `108` tests passed (`0` failed, `0` skipped)** + `tsc` exit `0`.
- **PR Review & CI:** Reviewed by Ari and merged as PR `#81` into `sprint1-staging`.

- **Release & Post-Deployment Smoke Checks (`L6-11`):**
  - Release PR `#83` (`sprint1-staging` $\rightarrow$ `main`) merged at `ab578532cfece93d56f710c6548a1349ed5975b4`, tagged **`v0.1.1-sprint1-fix`**.
  - **Deployment Summary (`EV-D-05`):** [EV-D-05_release-deploy-summary.png](./evidence/EV-D-05_release-deploy-summary.png) — GitHub Actions `deploy.yml` succeeded in `4m 27s` (`test-and-docker`: `2m 2s`, `deploy`: `2m 15s`); `Commit image tag: ab578532cfece93d56f710c6548a1349ed5975b4`; `Digest: asia-southeast1-docker.pkg.dev/cpe-se-course-2026/sc3de6abc/sc3de6abc@sha256:7fe363680ce9a7ed4521594803d3079dfc4ed1e8e0ddcbe3ebdb614d0ba54fb6`; `Smoke test: passed (health, readiness/DB, HTML, overview)`.
  - **Live Health Check:** `GET https://sc3de6abc-4d7hbszvwq-as.a.run.app/api/health` returned `HTTP/1.1 200 OK` `{"status":"ok"}` (`2026-12-04 11:04 UTC`).
  - **Post-Deployment Manual Smoke Check (`EV-D-06`, MANUAL):** [EV-D-06_post-deploy-smoke-overview.jpg](./evidence/EV-D-06_post-deploy-smoke-overview.jpg) — Logged into `https://sc3de6abc-4d7hbszvwq-as.a.run.app/overview` as `Ari User (USER)` (`2026-12-04`, commit `ab57853`); `/overview` loaded cleanly with persisted Cloud SQL data (`Main Bank Account: ฿28,800.00`, `TOTAL CASH HELD: ฿28,800.00`, `TOTAL EXPENSES: ฿1,200.00`, `Transaction History` showing `2026-11-26` `Opening Balance ฿30,000.00` and `Payment ฿1,200.00`).
  - **Gate G3 / Partner Retest Confirmation (`EV-D-07`):** Transmitted `v0.1.1-sprint1-fix` (`ab57853`) to Team 1; Team 1 retested the deployed release and confirmed acceptance (`EV-D-07`).

### D.2 Independent UAT Retest of Partner's Corrections (`L6-12`) — ✅ done (N/A)
Team 2 (`Ari 69540460006` & `Mathys 69540460017`) found **0 defects** on UniMerch (`548ff0ee1e1952181a9dc1121053613a37517b31`, Cloud Run Revision 1) during Part B (`UAT-01`–`UAT-05` all `PASS`, confirmed in Gate G2 `EV-C-01`). Consequently, no partner defect fixes required retesting.

### D.3 Final UAT Acceptance Decision on Partner's Product (`L6-13`) — ✅ done

| Field | Value |
|---|---|
| **Partner Product & Repository** | UniMerch Campus Store — https://github.com/ShrekIsLife1/AttalHaterAccount |
| **Deployed URL & Tested Version** | https://s3c35c9bd-4d7hbszvwq-as.a.run.app — Commit `548ff0ee1e1952181a9dc1121053613a37517b31` (Cloud Run Revision 1; Sprint 1 Tag `v0.1.0-sprint1` = `b011f66ff4a5dd891d441ba54d8089769c84af27`) |
| **Accepted Scope** | Sprint 1 (`F-01` to `F-05`, `AC-01` to `AC-18`); Sprint 2/3 (`F-06`–`F-12`) excluded |
| **Final Sprint 1 Decision** | **Accepted** |
| **Independent UAT Testers (Team 2)** | Ari (`69540460006`) & Mathys (`69540460017`) |
| **Decision Date** | `2026-12-04` |
| **Rationale & Evidence** | All 5 independent Sprint 1 UAT cases (`UAT-01` to `UAT-05`) executed manually by Ari and Mathys **PASSED** (`EV-A-05`, `EV-B-01a`, `EV-B-01b`, `EV-B-02`, `EV-B-03a`, `EV-B-03c`, `EV-B-04b`, `EV-B-04c`, `EV-B-05`, `EV-B-05b`) with `0` open Critical, Major, or Minor defects and `0` `BLOCKED` cases (`EV-C-01`). |
| **Conditions / Notes** | Acceptance applies strictly to the recorded Sprint 1 release (`548ff0ee1e1952181a9dc1121053613a37517b31` / Rev 1) and Sprint 1 scope (`F-01`–`F-05`). |
| **Partner Acknowledgement** | `⬜ TODO(human): Transmit decision to Team 1 (Clément & Baptiste) in shared channel and attach acknowledgement screenshot if applicable.` |

### D.4 Partner's Final UAT Acceptance Decision on MoneyLogger — ✅ done
*(Recorded by Team 1 on MoneyLogger's exact tested release `v0.1.1-sprint1-fix`.)*

| Field | Value |
|---|---|
| **Final Sprint 1 Decision** | **Accepted** |
| **Exact Tested Release / Revision** | `v0.1.1-sprint1-fix` (`ab578532cfece93d56f710c6548a1349ed5975b4`, digest `sha256:7fe363680ce9a7ed4521594803d3079dfc4ed1e8e0ddcbe3ebdb614d0ba54fb6`, URL `https://sc3de6abc-4d7hbszvwq-as.a.run.app`) |
| **Independent UAT Tester(s)** | Delrieu Clément (`69540460016`), Carré Baptiste (`69540460014`) |
| **Retest Date / Time** | `2026-12-04 18:12 ICT` |
| **Retest Observations / Evidence ID** | [`EV-D-07`](./evidence/EV-D-07_partner-retest-and-acceptance.png) — Team 1 (`Shmerk`) verified the live `v0.1.1-sprint1-fix` deployment as `User One (USER)` (`Account Overview` showing persisted `฿79,300.00` cash, `฿500.00` debt, `฿30,000.00` income, `฿1,200.00` expenses across 4 transactions) and confirmed: *"all good! Congratulations! you are done with the lab!"* |
| **Accepted Minor Limitations (if any)** | None — all 4 accepted Minor defects (`#73`–`#76`) were fixed and verified. |

---

## Appendices (`L6-15`) — ✅ done

### Appendix A: Relevant Sprint 1 Contract Excerpts
The following contract rules from the Software Requirements Specification (SRS) and Sprint 1 Architecture Baseline directly govern the UAT cases authored in `A.2`:

* **`FR-01` & `FR-02` (Authentication & Session Termination):** Users authenticate via email and password; upon success, an `HttpOnly`, `SameSite=Lax` signed cookie (`sid`) is issued. Logout revokes the session on the server and deletes the cookie.
* **`FR-03` & `FR-04` (Roles & RBAC):** Two roles exist: `ADMINISTRATOR` and `USER`. Every endpoint strictly enforces role membership.
* **`FR-07` & `FR-08` (Accounts & Balances):** Users view accounts categorized by type (`CASH`, `LOAN_TAKEN`, `LOAN_GIVEN`, `INCOME`, `EXPENSE`) with immediately derived balances.
* **`FR-11` (Opening Balance):** Initial capital is recorded as an Opening Balance transaction referencing a Cash or Loan account, establishing an immutable baseline balance.
* **`FR-13` (Receive Money):** Inflow transaction into a `CASH` account balanced by one or more positive allocation lines targeted at `INCOME` accounts.
* **`FR-14` & `FR-15` (Payment & Repayment):** Outflow transaction from a `CASH` account balanced by allocation lines targeted at `EXPENSE` accounts or repaying an outstanding `LOAN_TAKEN` account.
* **`FR-21` & `FR-22` (History & Period Summary):** Paginated reverse-chronological transaction log with expandable allocation lines. Period summary aggregates total income and expenses while excluding Opening Balance, transfers, and loan disbursements/repayments.
* **`BR-01` (Exact Allocation Sum Balance):** The transaction total amount must equal the exact sum of all itemized allocation lines ($\sum \text{lineAmounts} = \text{totalAmount}$). Any discrepancy is rejected with HTTP 422 `ALLOCATION_SUM_MISMATCH`.
* **`BR-02` (Integer Satang Minor Units):** All amounts are positive integer satang ($1\text{ THB} = 100\text{ satang}$). Negative or zero amounts are rejected.
* **`BR-05` (Income/Expense Derivation):** Period income is derived solely from `INCOME` lines; period expense is derived solely from `EXPENSE` lines.
* **`BR-06` (Double-Entry Balance Effects):** Cash account balance $= \sum(\text{Receipts}) + \text{Opening Balance} - \sum(\text{Payments})$.
* **`BR-07` (Cash Overdraft Prevention):** A payment or charge that would cause a `CASH` account balance to drop below zero satang is strictly rejected with HTTP 422 `INSUFFICIENT_FUNDS`.
* **`BR-08` (Excessive Loan Repayment Prevention):** A repayment allocation that exceeds the outstanding debt on a `LOAN_TAKEN` account is rejected with HTTP 422 `EXCESSIVE_REPAYMENT`.
* **`BR-09` (Chronological Constraint):** Transaction dates must be in the `Asia/Bangkok` timezone and cannot lie in the future.
* **`BR-10` (Strict Multi-Tenant Privacy):** Any attempt by User A to access, view, or modify User B's accounts or transactions returns HTTP 404 `ACCOUNT_NOT_FOUND` with zero information disclosure.
* **`BR-16` (Administrator Separation):** Administrators hold no financial accounts and are strictly forbidden from viewing or querying personal financial data (HTTP 403 `FORBIDDEN_ADMIN_FINANCIAL_ACCESS`).
* **`BR-17` & `BR-21` (Security Obscurity & Deactivation):** Login failures return an obscure generic message (`"Invalid email or password"`). Disabled users cannot log in.
* **`NFR-03` & `NFR-07` (Zero Rounding Error & Data Persistence):** Calculations are done in integer satang without IEEE 754 floating point drift. Data is persisted in relational Cloud SQL storage across restarts.

### Appendix B: Team Contribution Table
| Member | Part A (UAT Prep) | Part B (Partner UAT) | Part C (Reporting & Triage) | Part D (Fix / Retest / Report) |
|---|---|---|---|---|
| **Ari (`69540460006`)** | Baseline freeze (`L6-01` author); Case review & dry-run (`L6-02` reviewer); Safe handoff package (`L6-03` author). | `UAT-01`, `UAT-02`, `UAT-05` execution on UniMerch (`L6-05` author); `Order #4` spot-check (`L6-06` review). | Outgoing defect report summary (`L6-07` author); Received findings triage (`L6-08` author). | `#73` & `#75` RED→GREEN fixes (`L6-09`/`L6-10` author). |
| **Mathys (`69540460017`)** | Baseline review (`L6-01` reviewer); Executable UAT suite authoring (`L6-02` author); Handoff exchange (`L6-04` author). | `UAT-03`, `UAT-04` execution on UniMerch (`L6-06` author); `Order #4` spot-check (`L6-05` review). | Outgoing report review (`L6-07` reviewer); Received findings triage review (`L6-08` reviewer). | `#74` & `#76` RED→GREEN fixes (`L6-09`/`L6-10` author); `#73` & `#75` reviews; Release PR `#83` (`L6-11`); UniMerch acceptance decision (`L6-13` author); Final PDF assembly (`L6-15`). |

### Appendix C: AI-Use Declaration
- **Issue L6-01:** AI assistant (Antigravity) helped verify baseline git tag commits, format Cloud Run deployment evidence, and compile the draft template.
- **Issue L6-02:** AI assistant (Antigravity) assisted in structuring `uat-cases.md`, formulating mathematical proofs for expected balances, aligning AC references with `docs/traceability.md`, and documenting negative state invariants. All scenarios and calculations reviewed and validated by Mathys and Ari.
- **Issue L6-03:** AI assistant (Antigravity) assisted in structuring `handoff.md`, outlining safe test account tables without secrets, and drafting database reset procedures.
- **Issue L6-04:** AI assistant (Antigravity) assisted in compiling `handoff-exchange.md`, structuring the cross-team synchronization milestone schedule (Gates G1–G4), and documenting incoming/outgoing readiness checklists. All coordination items confirmed by Mathys and Ari.
- **Issue L6-05:** AI assistant (Antigravity) helped verify partner deployed version endpoint (`/api/version`), organize evidence screenshots (`EV-A-05`, `EV-B-01a`, `EV-B-01b`, `EV-B-02`, `EV-B-05`), and format Ari's manual UAT observations into `PDF_DRAFT.md`.
- **Issue L6-06:** AI assistant (Antigravity) analyzed UniMerch's React state-based navigation (`App.tsx`), supplied browser DevTools API verification snippets for `UAT-03`/`UAT-04`, organized Mathys's captured evidence (`EV-B-03a`, `EV-B-03c`, `EV-B-04b`, `EV-B-04c`), and formatted his manual UAT observations into `PDF_DRAFT.md`.
- **Issue L6-07:** AI assistant (Antigravity) formatted the Part C.1 outgoing defect summary (`No findings — all 5 partner Sprint 1 cases passed`) in `PDF_DRAFT.md` based on the verified Part B execution log.
- **Issue L6-08:** AI assistant (Antigravity) helped review Team 1's 4 received defect issues (`#73`–`#76`), verify their Sprint 1 contract references (`BR-09`, `D-15`, `NFR-10`, `F-04`–`F-07`), and structure the Part C.2 triage table in `PDF_DRAFT.md`.
- **Issue L6-09 / L6-10 (`#73`):** AI assistant (Antigravity) helped write the RED reproducing test (`tests/regression/def73_invalid_calendar_date.test.ts`), implement `isValidCalendarDate` (`src/utils/dateValidation.ts`) and route updates, and record RED/GREEN outputs (`EV-D-01`, `EV-D-02`) in `PDF_DRAFT.md`.
- **Issue L6-09 / L6-10 (`#75`):** AI assistant (Antigravity) helped write the RED reproducing test (`tests/regression/def75_summary_date_range_error.test.ts`), add `#summaryError` rendering and error handling in `src/views/overviewHtml.ts`, and record RED/GREEN outputs (`EV-D-03`, `EV-D-04`) in `PDF_DRAFT.md`.
- **Issues L6-09 / L6-10 (`#74`, `#76`):** AI assistant (Antigravity) wrote reproducing RED tests, implemented `hasValidAllocationEntries` (`#74`) and `opening-balance` future-date rejection + `dateInput.max` (`#76`), verified full regression, and documented `EV-D-02_74` and `EV-D-04_76` in `PDF_DRAFT.md`.
- **Issue L6-13:** AI assistant (Antigravity) formatted the final `Accepted` UAT decision record for UniMerch (`D.2`–`D.3`) based on Team 2's verified Part B results and Gate G2 confirmation (`EV-C-01`).
- **Issues L6-11 / L6-15:** AI assistant (Antigravity) verified live `/api/health` on `v0.1.1-sprint1-fix` (`ab57853`), organized deployment/retest evidence (`EV-D-05`, `EV-D-06`, `EV-D-07`), and assembled the final `PDF_DRAFT.md` report.

### Appendix D: Known Limitations
- **Scope Exclusions:** Sprint 2 and Sprint 3 features (`F-08` to `F-17`) are out of scope for Sprint 1 UAT acceptance.
- **Open Defects:** None — all 4 Minor defects (`#73`–`#76`) reported against MoneyLogger were fixed via RED/GREEN TDD and released in `v0.1.1-sprint1-fix`, and 0 defects were found on UniMerch (`548ff0e`).
- **Environment Note:** Cloud Run uses `min-instances = 0`, so the first request after an idle period incurs a ~2–4s cold start.
