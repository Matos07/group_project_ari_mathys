# MoneyLogger — Safe UAT Handoff Package (`L6-03`)

**Product:** MoneyLogger — Personal Money and Expense Logging System  
**Product Team (T2):** Ari (`69540460006`) & Mathys (`69540460017`)  
**Partner / UAT Team (T1):** Delrieu Clément (`69540460016`) & Carré Baptiste (`69540460014`)  
**Tested Release Baseline:** `v0.1.0-sprint1` (`5398affee8fdbd47302f97ea2fbed41198aaf1dd` on `main`)  
**Deployed Cloud Run Revision:** `sc3de6abc-00006-c8g` (`@sha256:9ac6484b74c3700dc96956d87bbfe87b3e82f2dfe465d35756f940a56ab03d22`)  
**Deployed URL:** https://sc3de6abc-4d7hbszvwq-as.a.run.app (UI entry: https://sc3de6abc-4d7hbszvwq-as.a.run.app/overview)  
**Accepted-for-Test Scope:** Sprint 1 (`F-01` to `F-07`, `SR-01`, `SR-02`). Sprint 2 and Sprint 3 features (`F-08` to `F-17`) are **out of scope**.

---

## 1. Safe Test Accounts (No Secrets in Git or PDF)

Credentials for these synthetic accounts are delivered **privately** to the UAT Team via the private course handoff channel. No passwords, tokens, or `.env` values are stored in Git, screenshots, or the PDF.

| Account Label | Email | Role | Purpose in UAT |
|---|---|---|---|
| `user1` | `demo.user1@example.test` | `USER` | Primary normal journey (`UAT-01`), business-rule/boundary checks (`UAT-02`), and persistence/history verification (`UAT-04`). |
| `user2` | `demo.user2@example.test` | `USER` | Cross-user ownership isolation (`UAT-03`) and admin deactivation/session revocation target (`UAT-05`). |
| `admin1` | `demo.admin@example.test` | `ADMINISTRATOR` | Admin user management (`UAT-05`) and denial of financial data/endpoints (`UAT-03`). |

---

## 2. Synthetic Data Setup (Seeded State)

Per `prisma/seed.ts`, each `USER` (`user1` and `user2`) starts with the following 10 synthetic default accounts at `0.00 THB` balance (and no transactions on a fresh seed):

| Account Name | Type | Subtype | Notes |
|---|---|---|---|
| `Wallet` | `CASH` | `WALLET` | Cash wallet |
| `Main Bank Account` | `CASH` | `BANK` | Primary account used in `UAT-01`, `UAT-02`, `UAT-04` |
| `Credit Card` | `LOAN_TAKEN` | `CREDIT_CARD` | Liability / credit card account |
| `Personal Loan` | `LOAN_GIVEN` | `NONE` | Receivable loan account |
| `Salary` | `INCOME` | `NONE` | Income category |
| `Interest` | `INCOME` | `NONE` | Income category |
| `Dining` | `EXPENSE` | `NONE` | Expense category |
| `Groceries` | `EXPENSE` | `NONE` | Expense category |
| `Electricity` | `EXPENSE` | `NONE` | Expense category |
| `Telecom` | `EXPENSE` | `NONE` | Expense category |

`admin1` (`ADMINISTRATOR`) holds **no financial accounts** (`BR-16`).

---

## 3. Case Sequence & Independence

- **`UAT-01` → `UAT-04`:** Sequential on `user1` (`UAT-01` records the opening balance, income, and expense totaling `11,300.00 THB`; `UAT-04` verifies history, filtering, and persistence of those 3 transactions).
- **`UAT-02`:** Independent (can run after `UAT-01` on `user1` since all 4 sub-tests are rejected and leave balances/history unchanged).
- **`UAT-03`:** Independent (uses `user1`, `user2`, `admin1`, plus an unauthenticated browser session).
- **`UAT-05`:** Independent (uses `admin1` and `user2`).

---

## 4. Reset & Cleanup Procedure

### Between Cases (UAT Team)
1. Always click **Log Out** before switching accounts, or use separate incognito/private browser windows (`user1`, `user2`, `admin1`).
2. At the end of `UAT-05`, **re-enable `user2`** (`demo.user2@example.test`) in `/admin/users` so `user2` is not left disabled.

### Full Database Reset Between UAT Rounds (Product Team)
Sprint 1 transactions are immutable (`BR-19`), so there is no UI delete action for transactions. To restore the deployed Cloud SQL database to a clean `0.00 THB` starting state:
1. Product Team clears the test transactions/re-initializes the demo database and runs the Cloud Run migration/seed job (`sc3de6abc-migrate`, which executes `npx prisma migrate deploy && npm run seed`) to re-upsert `admin1`, `user1`, `user2`, and their 10 default accounts.
2. **Local / Docker equivalent:** Run `npm run seed` (`tsx prisma/seed.ts`) with `SEED_PASSWORD` set in `.env` (never committed).
3. Contact the Product Team in the shared channel if a full reset is needed before a retest round.

---

## 5. Known Limitations & Support Contact

- **Known Limitations (Sprint 1):**
  - Sprint 2 and Sprint 3 features (`F-08` to `F-17`, e.g., edit/delete transactions, custom account creation) are not implemented and are out of scope for Sprint 1 UAT.
  - Transactions are immutable (`BR-19`); full state reset between UAT rounds requires Product Team intervention.
  - Cloud Run scales to zero when idle (`min-instances = 0`), so the first request after idle may take a few seconds (cold start).
- **Contact Person:** Ari (`69540460006`) & Mathys (`69540460017`) via the shared team chat channel.
- **Target Response Time:** Within 2 hours during daytime ICT (09:00–21:00 ICT) for UAT support or database resets.

---

## 6. Verification Checklist (`L6-03`)

- [ ] `⬜ TODO(human)`: Mathys logs in to https://sc3de6abc-4d7hbszvwq-as.a.run.app with `user1`, `user2`, and `admin1` and confirms all 3 accounts work and match preconditions.
- [ ] `⬜ TODO(human)`: Mathys verifies the reset/cleanup procedure at least once and records verification output (`EV-A-04`).
- [ ] `⬜ TODO(human)`: Ari/Mathys send the private credentials to Team 1 (Clément & Baptiste) via the private course handoff channel.
