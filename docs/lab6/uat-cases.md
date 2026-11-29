# MoneyLogger — Sprint 1 User Acceptance Testing (UAT) Case Suite

**Document Version:** 1.0  
**Target Application:** MoneyLogger — Personal Money and Expense Logging System  
**Product Team (T2):** Ari (`69540460006`) & Mathys (`69540460017`)  
**Tested Release Baseline:** `v0.1.0-sprint1` (Deployed Cloud Run Revision `sc3de6abc-00006-c8g`)  
**Assessed Sprint 1 Scope:** Features `F-01` through `F-07`, `SR-01`, `SR-02` (Excludes Sprint 2/3 features `F-08`–`F-17`)  
**Assigned Independent UAT Team (T1):** Delrieu Clément (`69540460016`) & Carré Baptiste (`69540460014`)  

---

## Suite Summary & Requirement Coverage

| Case ID | Category | Primary Requirement / AC References | Purpose | Target Role | Case Dependency |
|---|---|---|---|---|---|
| **UAT-01** | Normal Domain Journey | `F-03`, `F-04`, `F-05`, `F-06`, `F-07`, `BR-01`, `BR-02`, `BR-06`, `NFR-03`, `NFR-09`, `NFR-10` | Full normal flow: initial capital, receipt, expense, and exact arithmetic balance & summary derivation | `user1` | Independent (start after data reset) |
| **UAT-02** | Business Rule / Boundary | `F-05`, `F-06`, `BR-01`, `BR-02`, `BR-07`, `BR-08`, `BR-09`, `BR-19`, `NFR-03`, `NFR-07` | Rejection of allocation sum mismatch, cash overdraft, excessive loan repayment, and future dates with zero state alteration | `user1` | Independent (can run after UAT-01) |
| **UAT-03** | Forbidden Role / Ownership | `F-01`, `F-02`, `F-03`, `F-07`, `BR-10`, `BR-16`, `NFR-01`, `NFR-08` | Enforcement of cross-user privacy (HTTP 404) and strict administrator denial on financial data (HTTP 403) | `user1`, `user2`, `admin1` | Independent |
| **UAT-04** | State / History / Persistence | `F-03`, `F-07`, `NFR-05`, `NFR-07`, `NFR-09`, `NFR-10` | Verification of chronological order, allocation line expansion, and persistence across page reload, logout-login, and service restart | `user1` | Follows UAT-01 |
| **UAT-05** | Auth & Account Lifecycle | `F-01`, `F-02`, `BR-17`, `BR-21`, `NFR-01`, `NFR-02`, `NFR-05` | Obscure generic authentication error responses, session cookie revocation, and administrative account deactivation enforcement | `user1`, `user2`, `admin1` | Independent |

---

## Detailed Test Cases

### UAT-01: Normal Domain Journey — Opening Balance, Income, Expense, and Balance Net Derivation

* **Category:** Normal Domain Journey
* **Linked Requirements:** `F-03` (FR-07, AC-F03-01, AC-F03-02), `F-04` (FR-11, AC-F04-01), `F-05` (FR-13, AC-F05-01, AC-F05-02), `F-06` (FR-14, AC-F06-01), `F-07` (FR-21, FR-22, AC-F07-01..03), `BR-01`, `BR-02`, `BR-06`, `NFR-03`, `NFR-09`, `NFR-10`.
* **Purpose:** Verify that a standard user can record a dated opening balance, log a multi-line income transaction, record a multi-line expense transaction, and observe mathematically exact balance updates and period summary figures without rounding errors.
* **Role:** `user1` (`demo.user1@example.test`)
* **Preconditions:** Application reachable at deployed URL. User logged in as `user1`. `Main Bank Account` exists and starts with a baseline balance of 0.00 THB.
* **Execution Sequence:** Independent (starting point of financial sequence).

#### Numbered User Actions & Synthetic Inputs

1. **Record Opening Balance:**
   * Open the "Record Opening Balance" dialog.
   * Select Main Account: `Main Bank Account` (Type: `CASH`, Subtype: `BANK`).
   * Enter Amount: `10,000.00` THB (`10000.00`, 1 000 000 satang).
   * Enter Date: Today's date in `YYYY-MM-DD` format (Asia/Bangkok timezone).
   * Enter Description / Memo: `Initial capital deposit`.
   * Click **Save Opening Balance**.

2. **Record Multi-Allocation Income (Receive Money):**
   * Open the "Receive Money" dialog.
   * Select Deposit Account (Main Account): `Main Bank Account`.
   * Enter Total Amount: `2,500.00` THB (`2500.00`, 250 000 satang).
   * Enter Date: Today's date.
   * Enter Description: `November Salary & Bank Interest`.
   * Add Allocation Line 1:
     * Target Account: `Salary` (Type: `INCOME`).
     * Amount: `2,000.00` THB (200 000 satang).
     * Memo: `Base monthly salary`.
   * Add Allocation Line 2:
     * Target Account: `Interest` (Type: `INCOME`).
     * Amount: `500.00` THB (50 000 satang).
     * Memo: `Savings account interest`.
   * Verify line sum check: `2,000.00 + 500.00 = 2,500.00` THB (Exact match per BR-01).
   * Click **Save Transaction**.

3. **Record Multi-Allocation Expense (Payment):**
   * Open the "Record Payment / Expense" dialog.
   * Select Payment Account (Main Account): `Main Bank Account`.
   * Enter Total Amount: `1,200.00` THB (`1200.00`, 120 000 satang).
   * Enter Date: Today's date.
   * Enter Description: `Weekly essentials and dining`.
   * Add Allocation Line 1:
     * Target Account: `Groceries` (Type: `EXPENSE`).
     * Amount: `800.00` THB (80 000 satang).
     * Memo: `Supermarket groceries`.
   * Add Allocation Line 2:
     * Target Account: `Dining` (Type: `EXPENSE`).
     * Amount: `400.00` THB (40 000 satang).
     * Memo: `Weekend restaurant dinner`.
   * Verify line sum check: `800.00 + 400.00 = 1,200.00` THB (Exact match per BR-01).
   * Click **Save Transaction**.

4. **Inspect Overview & Period Summary:**
   * Navigate to the **Account Overview** view (`/overview`).
   * Review Account Cards, Transaction History table, and Income/Expense widget.

#### Explicit Expected Results & Arithmetic Calculation

* **Account Balance Calculation:**
  $$\text{Final Balance}(\text{Main Bank Account}) = +10\,000.00 + 2\,500.00 - 1\,200.00 = \mathbf{11\,300.00\text{ THB}}$$
  The card for `Main Bank Account` displays exactly **`11,300.00 THB`** (or `฿11,300.00`).
* **Period Summary Widget Calculation (excluding Opening Balance per BR-05):**
  * **Total Income:** $2\,000.00 (\text{Salary}) + 500.00 (\text{Interest}) = \mathbf{2\,500.00\text{ THB}}$.
  * **Total Expenses:** $800.00 (\text{Groceries}) + 400.00 (\text{Dining}) = \mathbf{1\,200.00\text{ THB}}$.
  * **Net Savings:** $\text{Income} - \text{Expenses} = 2\,500.00 - 1\,200.00 = \mathbf{+1\,300.00\text{ THB}}$.
* **Transaction History:** Exactly 3 transaction rows appear, ordered newest first:
  1. Payment (`1,200.00 THB`) to `Groceries` & `Dining`.
  2. Receipt (`2,500.00 THB`) from `Salary` & `Interest`.
  3. Opening Balance (`10,000.00 THB`) on `Main Bank Account`.

---

### UAT-02: Business-Rule & Boundary Enforcement — Allocation Mismatch, Negative Overdraft, and Excessive Repayment

* **Category:** Business-Rule / Boundary Case
* **Linked Requirements:** `F-05` (AC-F05-03, AC-F05-04), `F-06` (AC-F06-03, AC-F06-04, AC-F06-05, AC-F06-07), `BR-01`, `BR-02`, `BR-07`, `BR-08`, `BR-09`, `BR-19`, `NFR-03`, `NFR-07`.
* **Purpose:** Ensure that the ledger engine and API strictly reject illegal operations (allocation sum discrepancy, overdrafting cash balances, repaying beyond outstanding loan balances, future dates, and zero/negative amounts) and enforce atomic rollbacks with zero state changes.
* **Role:** `user1`
* **Preconditions:** `user1` logged in. `Wallet` balance is recorded at exactly `500.00 THB`. `Credit Card` has an initial loan/debt of `300.00 THB`.
* **Execution Sequence:** Independent.

#### Numbered User Actions & Synthetic Inputs

1. **Attempt Allocation Sum Mismatch (BR-01 Violation):**
   * Open "Record Payment".
   * Main Account: `Main Bank Account`. Total Amount: `1,000.00` THB.
   * Add Allocation Line: Target `Dining`, Amount `900.00` THB (Discrepancy: 100.00 THB unallocated).
   * Attempt to submit.
   * **Expected Result:** Form submission is rejected with visible alert: `"Allocation sum mismatch: sum of lines (900.00) must equal transaction total (1000.00)"` (HTTP 422 `ALLOCATION_SUM_MISMATCH`).

2. **Attempt Cash Account Overdraft (BR-07 Violation):**
   * Open "Record Payment".
   * Main Account: `Wallet` (Current balance: `500.00 THB`).
   * Total Amount: `600.00` THB (`60000` satang, which would result in $-100.00$ THB).
   * Add Allocation Line: Target `Dining`, Amount: `600.00` THB.
   * Attempt to submit.
   * **Expected Result:** Submission is rejected with error: `"Insufficient funds: cash account balance cannot become negative"` (HTTP 422 `INSUFFICIENT_FUNDS`).

3. **Attempt Excessive Loan Repayment (BR-08 Violation):**
   * Open "Record Payment" (Repayment mode).
   * Main Account: `Main Bank Account`. Total Amount: `500.00` THB.
   * Add Allocation Line: Target `Credit Card` (Current debt: `300.00 THB`), Amount: `500.00` THB (Excess: `200.00 THB`).
   * Attempt to submit.
   * **Expected Result:** Submission is rejected with error: `"Repayment amount (500.00) exceeds outstanding debt (300.00)"` (HTTP 422 `EXCESSIVE_REPAYMENT`).

4. **Attempt Future Date (BR-09 Violation) and Zero Amount (BR-02 Violation):**
   * Attempt to submit a Receive Money transaction dated tomorrow (`YYYY-MM-DD + 1 day`).
   * Attempt to submit a transaction with Total Amount `0.00` THB.
   * **Expected Result:** Both rejected with validation errors (`INVALID_TRANSACTION_DATE`, `INVALID_AMOUNT`).

#### Explicit Negative State Invariant Verification

* Navigate back to `/overview`.
* **Verified State:**
  * `Wallet` balance remains strictly **`500.00 THB`** (unchanged).
  * `Credit Card` debt remains strictly **`300.00 THB`** (unchanged).
  * `Main Bank Account` balance is **completely untouched**.
  * No new transaction row was added to the history table (zero side-effects per NFR-07).

---

### UAT-03: Forbidden Role & Multi-Tenant Data Isolation (RBAC & Cross-User Privacy)

* **Category:** Forbidden Role / Ownership Case
* **Linked Requirements:** `F-01` (FR-03, FR-04, AC-F01-08..10), `F-02` (FR-05, AC-F02-01), `F-03` (AC-F03-04), `F-07` (AC-F07-06), `BR-10`, `BR-16`, `NFR-01`, `NFR-08`.
* **Purpose:** Verify that user data is completely isolated between tenants (preventing cross-user snooping or URL tampering) and that Administrators are strictly denied access to financial data per BR-16.
* **Roles:** `user1` (`demo.user1@example.test`), `user2` (`demo.user2@example.test`), `admin1` (`demo.admin@example.test`).
* **Preconditions:** Pre-seeded accounts exist for `user1`, `user2`, and `admin1`.
* **Execution Sequence:** Independent.

#### Numbered User Actions & Synthetic Inputs

1. **Cross-Tenant Ownership Tampering (BR-10):**
   * Log in as `user1`. Copy the Account ID of `user1`'s `Main Bank Account` (e.g. from network inspector or DOM, denoted `ACC_ID_USER1`).
   * Log out of `user1`.
   * Log in as `user2`.
   * In the browser address bar or via API client, make a direct request to view or access `user1`'s account:
     `GET /api/accounts/ACC_ID_USER1`
   * Inquire about `user1`'s transactions:
     `GET /api/transactions?accountId=ACC_ID_USER1`
   * **Expected Result:** The server responds with **HTTP 404 Not Found** (`ACCOUNT_NOT_FOUND`). No information, account name, or balance belonging to `user1` is disclosed to `user2`.

2. **Administrator Denial on Financial Routes (BR-16):**
   * Log out of `user2`. Log in as `admin1` (`demo.admin@example.test`).
   * Observe redirection to Administrator Dashboard (`/admin/users`).
   * Attempt to navigate directly to the user financial overview:
     `GET /overview`
   * Attempt to call the financial accounts API:
     `GET /api/accounts`
   * Attempt to call the transaction history API:
     `GET /api/transactions`
   * **Expected Result:**
     * API endpoints return **HTTP 403 Forbidden** with error code `FORBIDDEN_ADMIN_FINANCIAL_ACCESS` and message `"Administrators are prohibited from holding or viewing financial accounts (BR-16)"`.
     * The admin UI presents only user management controls (Disable / Enable user, role status) without displaying any personal financial figures.

3. **Unauthenticated Access Denial:**
   * Clear all cookies or open an Incognito window.
   * Attempt direct navigation to `GET /api/accounts` or `GET /api/transactions`.
   * **Expected Result:** Server responds with **HTTP 401 Unauthorized** (`UNAUTHORIZED`). Navigating to `/overview` or `/admin/users` automatically redirects the browser to the login screen.

---

### UAT-04: State, History, and Session Persistence across Restart

* **Category:** State / History / Persistence Case
* **Linked Requirements:** `F-03` (AC-F03-02), `F-07` (FR-21, AC-F07-01..03), `NFR-05`, `NFR-07`, `NFR-09`, `NFR-10`.
* **Purpose:** Demonstrate that recorded transactions and derived balances survive browser reloads, session logouts/logins, and application service restarts (e.g., Cloud Run scale-to-zero) with zero data loss or ordering corruption.
* **Role:** `user1`
* **Preconditions:** UAT-01 has been executed. `Main Bank Account` balance is `11,300.00 THB` with 3 recorded transactions.
* **Execution Sequence:** Follows UAT-01.

#### Numbered User Actions & Synthetic Inputs

1. **Browser Hard Refresh:**
   * While viewing `/overview` with `user1`, press `Ctrl + F5` (Hard Reload).
   * **Expected Result:** The page reloads. The card balance remains exactly **`11,300.00 THB`**. All 3 transactions remain in the table in reverse chronological order with line memos and amounts intact.

2. **Session Logout & Re-authentication:**
   * Click **Log Out** button in the header.
   * Confirm redirection to the Sign In screen.
   * Attempt to click the browser **Back** button.
   * Confirm that no private financial data is cached or displayed without an active session.
   * Log in again with `user1` credentials.
   * **Expected Result:** The authenticated session is re-established. The balances, period income (`2,500.00 THB`), period expenses (`1,200.00 THB`), and net savings (`+1,300.00 THB`) are completely restored without alteration.

3. **Application Restart / Scale-to-Zero Durability (NFR-07):**
   * Trigger an application container restart (or wait for Cloud Run container scale-to-zero idle timeout of 15 minutes, or restart local docker compose).
   * Access the public URL `https://sc3de6abc-4d7hbszvwq-as.a.run.app/overview`.
   * Log in as `user1`.
   * **Expected Result:** Database connectivity is immediately confirmed via `/api/ready`. The entire ledger state is preserved intact from Cloud SQL PostgreSQL storage. No transactions are duplicated or lost.

---

### UAT-05: Authentication Security, Session Revocation, and Account Lifecycle

* **Category:** Authentication & Account Lifecycle (Supporting Security Case)
* **Linked Requirements:** `F-01` (FR-01, FR-02, BR-17, BR-21, NFR-01, NFR-02, NFR-05), `F-02` (FR-06, BR-17, BR-18).
* **Purpose:** Verify password obscurity (BR-21 generic messages), cryptographically signed session cookies, session termination upon logout, and administrator disabling of accounts blocking login.
* **Roles:** `user1`, `user2`, `admin1`.
* **Preconditions:** Pre-seeded users exist and are active.
* **Execution Sequence:** Independent.

#### Numbered User Actions & Synthetic Inputs

1. **Obscure Authentication Error Messages (BR-21):**
   * On `/overview` login form, enter non-existent email: `nonexistent.user@example.test` with password `DummyPassword123!`.
   * Click **Sign In**.
   * Note the error response: `"Invalid email or password"` (HTTP 401 `INVALID_CREDENTIALS`).
   * Enter a valid registered email (`demo.user1@example.test`) but an incorrect password: `WrongPassword123!`.
   * Click **Sign In**.
   * **Expected Result:** Server returns the exact same message: `"Invalid email or password"` (HTTP 401 `INVALID_CREDENTIALS`). An external attacker cannot enumerate registered email accounts.

2. **Session Cookie Revocation (FR-02):**
   * Log in with valid credentials for `user1`.
   * Inspect browser cookies: signed session cookie `sid` is present (`HttpOnly`, `SameSite=Lax`).
   * Click **Log Out**.
   * **Expected Result:** `sid` cookie is cleared from the browser and the session record is deleted from the server database. Attempting to use the old session cookie returns HTTP 401.

3. **Administrative Account Deactivation (FR-06, BR-17):**
   * Log in as `admin1` (`demo.admin@example.test`).
   * On `/admin/users`, locate `demo.user2@example.test` (User Two).
   * Click the **Disable Account** button.
   * Observe status change to `Inactive` / `Disabled`.
   * Log out of `admin1`.
   * Attempt to log in as `demo.user2@example.test` with its correct password.
   * **Expected Result:** Login is rejected with the standard generic error message `"Invalid email or password"` (BR-17, BR-21).
   * Log in back as `admin1`, click **Enable Account** for `user2`.
   * Verify `user2` can immediately log in successfully once re-enabled.
