import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';

describe('Part A: Sprint 1 Continuity Verification (SRS 4.4 Worked Example)', () => {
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
    expect(res.status).toBe(200);
    return { cookie: res.headers['set-cookie'], user: res.body.user };
  }

  it('CONT-S1-01: Original Sprint 1 critical journey (SRS 4.4) and core rejections still pass on Sprint 2 candidate', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const card = accounts.find((a) => a.name === 'Credit Card')!;
    const salary = accounts.find((a) => a.name === 'Salary')!;
    const dining = accounts.find((a) => a.name === 'Dining')!;
    const groceries = accounts.find((a) => a.name === 'Groceries')!;

    // Step 1: Opening balance 50,000.00 THB on Bank
    const s1 = await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 5000000, date: '2026-10-01' });
    expect(s1.status).toBe(201);

    // Step 2: Receive 30,000.00 THB Salary into Bank
    const s2 = await request(app)
      .post('/api/transactions/receipt')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 3000000,
        transactionDate: '2026-10-02',
        description: 'October Salary',
        allocations: [{ targetAccountId: salary.id, amountMinor: 3000000 }]
      });
    expect(s2.status).toBe(201);

    // Step 3: Charge 1,200.00 THB on Credit Card (Dining 800 + Groceries 400)
    const s3 = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: card.id,
        totalMinor: 120000,
        transactionDate: '2026-10-03',
        description: 'Dining and groceries',
        allocations: [
          { targetAccountId: dining.id, amountMinor: 80000 },
          { targetAccountId: groceries.id, amountMinor: 40000 }
        ]
      });
    expect(s3.status).toBe(201);

    // Step 4: Repay 700.00 THB on Credit Card from Bank
    const s4 = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 70000,
        transactionDate: '2026-10-04',
        description: 'Card partial repayment',
        allocations: [{ targetAccountId: card.id, amountMinor: 70000 }]
      });
    expect(s4.status).toBe(201);

    // Verify derived balances: Bank = 79,300.00 THB, Card debt = 500.00 THB
    const overview = await request(app).get('/api/accounts').set('Cookie', cookie);
    expect(overview.status).toBe(200);
    expect(overview.body.accounts.find((a: any) => a.id === bank.id).balanceMinor).toBe(7930000);
    expect(overview.body.accounts.find((a: any) => a.id === card.id).balanceMinor).toBe(50000);

    // Verify income = 30,000.00 THB, expenses = 1,200.00 THB
    const summary = await request(app)
      .get('/api/summary/income-expense?fromDate=2026-10-01&toDate=2026-10-31')
      .set('Cookie', cookie);
    expect(summary.status).toBe(200);
    expect(summary.body.incomeMinor).toBe(3000000);
    expect(summary.body.expenseMinor).toBe(120000);

    // Core Sprint 1 rejections still enforced:
    // BR-01 sum mismatch
    const rMismatch = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: card.id,
        totalMinor: 120000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 80000 }]
      });
    expect(rMismatch.status).toBe(422);
    expect(rMismatch.body.error.code).toBe('ALLOCATION_SUM_MISMATCH');

    // BR-07 overdraft (100,000 THB from Bank)
    const rOverdraft = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 10000000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 10000000 }]
      });
    expect(rOverdraft.status).toBe(422);
    expect(rOverdraft.body.error.code).toBe('OVERDRAFT_DISALLOWED');

    // BR-08 repayment above debt (600 THB when debt is 500 THB)
    const rRepayCap = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 60000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: card.id, amountMinor: 60000 }]
      });
    expect(rRepayCap.status).toBe(422);
    expect(rRepayCap.body.error.code).toBe('REPAYMENT_EXCEEDS_DEBT');

    // BR-10 foreign resource 404
    const { cookie: cookie2 } = await loginAs('demo.user2@example.test');
    const rForeign = await request(app)
      .get(`/api/transactions/${s3.body.transaction.id}`)
      .set('Cookie', cookie2);
    expect(rForeign.status).toBe(404);

    // BR-16 admin blocked from financial endpoint (403)
    const { cookie: adminCookie } = await loginAs('demo.admin@example.test');
    const rAdmin = await request(app).get('/api/accounts').set('Cookie', adminCookie);
    expect(rAdmin.status).toBe(403);
  });
});
