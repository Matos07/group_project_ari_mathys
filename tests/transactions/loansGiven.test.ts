import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';
import { overviewHtml } from '../../src/views/overviewHtml.js';

describe('F-09: Loans Given UI Controls', () => {
  it('TEST-F09-UI: overviewHtml includes LOAN_GIVEN targets in both Receipt and Payment allocation dropdowns', () => {
    expect(overviewHtml).toContain('(Loan Given - Lend)');
    expect(overviewHtml).toContain('(Loan Given - Repayment)');
  });
});

describe('F-09: Loans Given — Lend & Receive Repayment (FR-16, FR-17, BR-03, BR-05, BR-08)', () => {
  const app = createApp();
  const testPassword = 'Password123!';

  beforeEach(async () => {
    await prisma.allocationLine.deleteMany({});
    await prisma.transaction.deleteMany({});
    await seedDatabase(prisma, testPassword);
  });

  async function loginAs(email: string) {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password: testPassword });
    const cookie = res.headers['set-cookie'];
    return { cookie, user: res.body.user };
  }

  it('TEST-F09-01 / AC-F09-01: Lend money from Cash to Loan Given — 201 Created, owed increases, expense summary unchanged', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const loanGiven = accounts.find((a) => a.type === 'LOAN_GIVEN')!;

    // Seed 10,000.00 THB opening balance in Bank
    const openRes = await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 1000000, date: '2026-10-01' });
    expect(openRes.status).toBe(201);

    // Lend 2,000.00 THB from Bank to Loan Given
    const lendRes = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 200000,
        transactionDate: '2026-10-05',
        description: 'Lent money to friend',
        allocations: [{ targetAccountId: loanGiven.id, amountMinor: 200000, memo: 'Short-term loan' }]
      });

    expect(lendRes.status).toBe(201);

    const overviewRes = await request(app).get('/api/accounts').set('Cookie', cookie);
    expect(overviewRes.status).toBe(200);
    const updatedBank = overviewRes.body.accounts.find((a: any) => a.id === bank.id);
    const updatedLoanGiven = overviewRes.body.accounts.find((a: any) => a.id === loanGiven.id);
    expect(updatedBank.balanceMinor).toBe(800000);
    expect(updatedLoanGiven.balanceMinor).toBe(200000);

    // Lending must NOT count as expense (BR-05)
    const summaryRes = await request(app)
      .get('/api/summary/income-expense?from=2026-10-01&to=2026-10-31')
      .set('Cookie', cookie);
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.expenseMinor).toBe(0);
    expect(summaryRes.body.incomeMinor).toBe(0);
  });

  it('TEST-F09-02 / AC-F09-02: Receive partial repayment on Loan Given — 201 Created, owed decreases, income summary unchanged', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const loanGiven = accounts.find((a) => a.type === 'LOAN_GIVEN')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 1000000, date: '2026-10-01' });

    await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 200000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: loanGiven.id, amountMinor: 200000 }]
      });

    // Receive partial repayment of 1,200.00 THB into Bank
    const repayRes = await request(app)
      .post('/api/transactions/receipt')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 120000,
        transactionDate: '2026-10-10',
        description: 'Partial loan repayment received',
        allocations: [{ targetAccountId: loanGiven.id, amountMinor: 120000, memo: 'Installment 1' }]
      });

    expect(repayRes.status).toBe(201);

    const overviewRes = await request(app).get('/api/accounts').set('Cookie', cookie);
    const updatedBank = overviewRes.body.accounts.find((a: any) => a.id === bank.id);
    const updatedLoanGiven = overviewRes.body.accounts.find((a: any) => a.id === loanGiven.id);
    expect(updatedBank.balanceMinor).toBe(920000);
    expect(updatedLoanGiven.balanceMinor).toBe(80000);

    // Repayment received must NOT count as income (BR-05)
    const summaryRes = await request(app)
      .get('/api/summary/income-expense?from=2026-10-01&to=2026-10-31')
      .set('Cookie', cookie);
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.incomeMinor).toBe(0);
    expect(summaryRes.body.expenseMinor).toBe(0);
  });

  it('TEST-F09-03 / AC-F09-03: Reject repayment exceeding owed amount (multi-line sum) — 422 REPAYMENT_EXCEEDS_DEBT', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const loanGiven = accounts.find((a) => a.type === 'LOAN_GIVEN')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: loanGiven.id, amountMinor: 80000, date: '2026-10-01' });

    const countBefore = await prisma.transaction.count();

    const repayRes = await request(app)
      .post('/api/transactions/receipt')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 100000,
        transactionDate: '2026-10-10',
        allocations: [
          { targetAccountId: loanGiven.id, amountMinor: 50000 },
          { targetAccountId: loanGiven.id, amountMinor: 50000 }
        ]
      });

    expect(repayRes.status).toBe(422);
    expect(repayRes.body.error.code).toBe('REPAYMENT_EXCEEDS_DEBT');
    expect(await prisma.transaction.count()).toBe(countBefore);
  });

  it('TEST-F09-04 / AC-F09-04: Foreign Loan Given account returns 404 ACCOUNT_NOT_FOUND (BR-10)', async () => {
    const { cookie: cookie1, user: user1 } = await loginAs('demo.user1@example.test');
    const { user: user2 } = await loginAs('demo.user2@example.test');

    const user1Bank = (await prisma.account.findFirst({ where: { userId: user1.id, name: 'Main Bank Account' } }))!;
    const user2LoanGiven = (await prisma.account.findFirst({ where: { userId: user2.id, type: 'LOAN_GIVEN' } }))!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie1)
      .send({ accountId: user1Bank.id, amountMinor: 100000, date: '2026-10-01' });

    const res = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie1)
      .send({
        mainAccountId: user1Bank.id,
        totalMinor: 10000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: user2LoanGiven.id, amountMinor: 10000 }]
      });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('ACCOUNT_NOT_FOUND');
  });
});
