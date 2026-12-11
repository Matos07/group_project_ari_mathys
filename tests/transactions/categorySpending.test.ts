import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';
import { overviewHtml } from '../../src/views/overviewHtml.js';

describe('F-16: Category Spending Summary UI Controls', () => {
  it('TEST-F16-UI: overviewHtml includes Category Spending Breakdown panel', () => {
    expect(overviewHtml).toContain('categorySpendingSection');
    expect(overviewHtml).toContain('categorySpendingBody');
  });
});

describe('F-16: Category Spending Summary (FR-24, BR-05, BR-10)', () => {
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

  it('TEST-F16-01 / AC-F16-01: Sums non-voided EXPENSE allocation lines sorted descending by amount', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const card = accounts.find((a) => a.name === 'Credit Card')!;
    const dining = accounts.find((a) => a.name === 'Dining')!;
    const groceries = accounts.find((a) => a.name === 'Groceries')!;

    await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: card.id,
        totalMinor: 120000,
        transactionDate: '2026-10-15',
        description: 'Food & groceries',
        allocations: [
          { targetAccountId: groceries.id, amountMinor: 40000 },
          { targetAccountId: dining.id, amountMinor: 80000 }
        ]
      });

    // Outside range transaction (must be excluded)
    await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: card.id,
        totalMinor: 50000,
        transactionDate: '2026-11-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 50000 }]
      });

    const res = await request(app)
      .get('/api/summary/categories?from=2026-10-01&to=2026-10-31')
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.totalExpenseMinor).toBe(120000);
    expect(res.body.categories).toHaveLength(2);
    expect(res.body.categories[0]).toMatchObject({
      accountId: dining.id,
      name: 'Dining',
      amountMinor: 80000
    });
    expect(res.body.categories[1]).toMatchObject({
      accountId: groceries.id,
      name: 'Groceries',
      amountMinor: 40000
    });
  });

  it('TEST-F16-02 / AC-F16-02: Excludes repayments, transfers, and voided expenses (BR-05)', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const wallet = accounts.find((a) => a.name === 'Wallet')!;
    const card = accounts.find((a) => a.name === 'Credit Card')!;
    const dining = accounts.find((a) => a.name === 'Dining')!;
    const groceries = accounts.find((a) => a.name === 'Groceries')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 500000, date: '2026-10-01' });

    // Valid Dining 300 THB
    const exp1 = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: card.id,
        totalMinor: 30000,
        transactionDate: '2026-10-10',
        allocations: [{ targetAccountId: dining.id, amountMinor: 30000 }]
      });

    // Card repayment 200 THB (not expense)
    await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 20000,
        transactionDate: '2026-10-11',
        allocations: [{ targetAccountId: card.id, amountMinor: 20000 }]
      });

    // Transfer to Wallet 100 THB (not expense)
    await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 10000,
        transactionDate: '2026-10-12',
        allocations: [{ targetAccountId: wallet.id, amountMinor: 10000 }]
      });

    // Void exp1 by correcting it to Groceries 450 THB
    await request(app)
      .post(`/api/transactions/${exp1.body.transaction.id}/correct`)
      .set('Cookie', cookie)
      .send({
        mainAccountId: card.id,
        totalMinor: 45000,
        transactionDate: '2026-10-10',
        allocations: [{ targetAccountId: groceries.id, amountMinor: 45000 }]
      });

    const res = await request(app)
      .get('/api/summary/categories?from=2026-10-01&to=2026-10-31')
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.totalExpenseMinor).toBe(45000);
    expect(res.body.categories).toHaveLength(1);
    expect(res.body.categories[0].name).toBe('Groceries');
  });

  it('TEST-F16-03 / AC-F16-03: Invalid date range or malformed date returns 400', async () => {
    const { cookie } = await loginAs('demo.user1@example.test');

    const badRange = await request(app)
      .get('/api/summary/categories?from=2026-11-10&to=2026-11-01')
      .set('Cookie', cookie);
    expect(badRange.status).toBe(400);
    expect(badRange.body.error.code).toBe('INVALID_DATE_RANGE');

    const badDate = await request(app)
      .get('/api/summary/categories?from=2026-02-30')
      .set('Cookie', cookie);
    expect(badDate.status).toBe(400);
    expect(badDate.body.error.code).toBe('INVALID_DATE');
  });

  it('TEST-F16-04: Unauthenticated returns 401, Admin returns 403, User 2 sees 0 for User 1 spending', async () => {
    const unauth = await request(app).get('/api/summary/categories');
    expect(unauth.status).toBe(401);

    const { cookie: adminCookie } = await loginAs('demo.admin@example.test');
    const adminRes = await request(app).get('/api/summary/categories').set('Cookie', adminCookie);
    expect(adminRes.status).toBe(403);

    const { cookie: cookie2 } = await loginAs('demo.user2@example.test');
    const u2Res = await request(app).get('/api/summary/categories').set('Cookie', cookie2);
    expect(u2Res.status).toBe(200);
    expect(u2Res.body.totalExpenseMinor).toBe(0);
    expect(u2Res.body.categories).toEqual([]);
  });
});
