import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';

describe('NFR-13: Concurrent Overdraft Protection', () => {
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

  it('TEST-NFR13-01 / AC-NFR13-01: Two concurrent payments cannot together overdraw a Cash account', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const dining = accounts.find((a) => a.name === 'Dining')!;

    // Set Bank opening balance to 1,000.00 THB (100,000 satang)
    const openRes = await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({
        accountId: bank.id,
        amountMinor: 100000,
        date: '2026-10-01',
        description: 'Initial bank balance'
      });
    expect(openRes.status).toBe(201);

    // Fire two concurrent 700.00 THB (70,000 satang) payments from Bank
    const makePayment = (desc: string) =>
      request(app)
        .post('/api/transactions/payment')
        .set('Cookie', cookie)
        .send({
          mainAccountId: bank.id,
          totalMinor: 70000,
          transactionDate: '2026-10-02',
          description: desc,
          allocations: [{ targetAccountId: dining.id, amountMinor: 70000, memo: desc }]
        });

    const [res1, res2] = await Promise.all([
      makePayment('Concurrent payment 1'),
      makePayment('Concurrent payment 2')
    ]);

    const statuses = [res1.status, res2.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 422]);

    const rejected = res1.status === 422 ? res1 : res2;
    expect(rejected.body.error.code).toBe('OVERDRAFT_DISALLOWED');

    // Verify Bank balance is 300.00 THB (30,000 satang), never negative
    const overviewRes = await request(app).get('/api/accounts').set('Cookie', cookie);
    expect(overviewRes.status).toBe(200);
    const updatedBank = overviewRes.body.accounts.find((a: any) => a.id === bank.id);
    expect(updatedBank.balanceMinor).toBe(30000);
  });
});
