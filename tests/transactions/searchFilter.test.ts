import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';

describe('F-14: Search & Filter Transactions (FR-23, BR-10, NFR-01, NFR-10)', () => {
  const app = createApp();
  const testPassword = 'Password123!';

  beforeEach(async () => {
    await prisma.allocationLine.deleteMany({});
    await prisma.transaction.deleteMany({});
    await prisma.account.deleteMany({});
    await seedDatabase(prisma, testPassword);
  });

  async function loginAs(email: string) {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password: testPassword });
    const cookie = res.headers['set-cookie'];
    return { cookie, user: res.body.user };
  }

  async function seedUser1Transactions(userId: string) {
    const accounts = await prisma.account.findMany({ where: { userId } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const wallet = accounts.find((a) => a.name === 'Wallet')!;
    const salary = accounts.find((a) => a.type === 'INCOME')!;
    const food = accounts.find((a) => a.type === 'EXPENSE')!;

    await prisma.transaction.create({
      data: {
        userId,
        kind: 'OPENING_BALANCE',
        mainAccountId: bank.id,
        totalMinor: 5000000,
        transactionDate: '2026-09-30',
        description: 'Initial bank deposit'
      }
    });

    await prisma.transaction.create({
      data: {
        userId,
        kind: 'RECEIPT',
        mainAccountId: bank.id,
        totalMinor: 3000000,
        transactionDate: '2026-10-05',
        description: 'October Salary',
        allocations: {
          create: [{ targetAccountId: salary.id, amountMinor: 3000000, memo: 'Monthly payroll' }]
        }
      }
    });

    await prisma.transaction.create({
      data: {
        userId,
        kind: 'PAYMENT',
        mainAccountId: wallet.id,
        totalMinor: 120000,
        transactionDate: '2026-10-15',
        description: 'Weekend market',
        allocations: {
          create: [{ targetAccountId: food.id, amountMinor: 120000, memo: 'Fresh groceries' }]
        }
      }
    });

    await prisma.transaction.create({
      data: {
        userId,
        kind: 'PAYMENT',
        mainAccountId: bank.id,
        totalMinor: 25000,
        transactionDate: '2026-11-02',
        description: 'Coffee shop',
        allocations: {
          create: [{ targetAccountId: food.id, amountMinor: 25000, memo: 'Latte' }]
        }
      }
    });

    return { bank, wallet, salary, food };
  }

  it('TEST-F14-01 / AC-F14-01: Filters by date range and accountId (matching main or allocation target)', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const { wallet } = await seedUser1Transactions(user.id);

    const res = await request(app)
      .get(`/api/transactions?fromDate=2026-10-01&toDate=2026-10-31&accountId=${wallet.id}`)
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.transactions).toHaveLength(1);
    expect(res.body.transactions[0].description).toBe('Weekend market');
    expect(res.body.pagination.totalCount).toBe(1);
  });

  it('TEST-F14-02 / AC-F14-02: Filters by minAmountMinor, maxAmountMinor, and case-insensitive q across description and memo', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    await seedUser1Transactions(user.id);

    const res = await request(app)
      .get('/api/transactions?minAmountMinor=50000&maxAmountMinor=200000&q=GROCER')
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.transactions).toHaveLength(1);
    expect(res.body.transactions[0].description).toBe('Weekend market');
  });

  it('TEST-F14-03 / AC-F14-03: Rejects invalid date range (fromDate > toDate) with 400 INVALID_DATE_RANGE and invalid amount range with 400 INVALID_INPUT', async () => {
    const { cookie } = await loginAs('demo.user1@example.test');

    const dateRes = await request(app)
      .get('/api/transactions?fromDate=2026-11-10&toDate=2026-11-01')
      .set('Cookie', cookie);
    expect(dateRes.status).toBe(400);
    expect(dateRes.body.error.code).toBe('INVALID_DATE_RANGE');

    const amtRes = await request(app)
      .get('/api/transactions?minAmountMinor=500000&maxAmountMinor=100000')
      .set('Cookie', cookie);
    expect(amtRes.status).toBe(400);
    expect(amtRes.body.error.code).toBe('INVALID_INPUT');
  });

  it('TEST-F14-04 / AC-F14-04: Enforces user isolation (BR-10) and authentication (NFR-01)', async () => {
    const user1 = await loginAs('demo.user1@example.test');
    const { bank } = await seedUser1Transactions(user1.user.id);
    const user2 = await loginAs('demo.user2@example.test');

    const res = await request(app)
      .get(`/api/transactions?accountId=${bank.id}&q=Salary`)
      .set('Cookie', user2.cookie);
    expect(res.status).toBe(200);
    expect(res.body.transactions).toHaveLength(0);
    expect(res.body.pagination.totalCount).toBe(0);

    const unauth = await request(app).get('/api/transactions?q=Salary');
    expect(unauth.status).toBe(401);
  });

  it('serves overview page with transaction history search & filter controls (NFR-10)', async () => {
    const res = await request(app).get('/overview');
    expect(res.status).toBe(200);
    expect(res.text).toContain('historyFilterQ');
    expect(res.text).toContain('historyFilterAccount');
    expect(res.text).toContain('applyHistoryFilters');
  });
});
