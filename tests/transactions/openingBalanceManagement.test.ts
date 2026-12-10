import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';
import { overviewHtml } from '../../src/views/overviewHtml.js';

describe('F-13: Opening Balance Management UI Controls', () => {
  it('TEST-F13-UI: overviewHtml includes Edit Opening Balance trigger', () => {
    expect(overviewHtml).toContain('Edit Opening Balance');
    expect(overviewHtml).toContain('openEditOpeningBalanceModal');
  });
});

describe('F-13: Opening Balance Management (FR-12, BR-07, BR-10, BR-19)', () => {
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

  it('TEST-F13-01 / AC-F13-01: Edit existing opening balance preserves audit history and updates derived balance', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const bank = (await prisma.account.findFirst({ where: { userId: user.id, name: 'Main Bank Account' } }))!;

    const openRes = await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 500000, date: '2026-10-01', description: 'Initial' });
    expect(openRes.status).toBe(201);
    const origId = openRes.body.transaction.id;

    // Edit opening balance 5,000 -> 8,000 THB
    const editRes = await request(app)
      .post(`/api/transactions/${origId}/correct`)
      .set('Cookie', cookie)
      .send({ amountMinor: 800000, date: '2026-10-01', description: 'Corrected opening' });
    expect(editRes.status).toBe(201);
    const replacementId = editRes.body.replacementTransaction.id;

    const overviewRes = await request(app).get('/api/accounts').set('Cookie', cookie);
    expect(overviewRes.status).toBe(200);
    const updatedBank = overviewRes.body.accounts.find((a: any) => a.id === bank.id);
    expect(updatedBank.balanceMinor).toBe(800000);
    expect(updatedBank.hasOpeningBalance).toBe(true);
    expect(updatedBank.openingBalanceTxId).toBe(replacementId);

    const historyRes = await request(app).get('/api/transactions').set('Cookie', cookie);
    const origRow = historyRes.body.transactions.find((t: any) => t.id === origId);
    expect(origRow.voidedAt).toBeTruthy();
    expect(origRow.replacedById).toBe(replacementId);
  });

  it('TEST-F13-02 / AC-F13-02: Reject opening balance edit that would cause negative Cash balance', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const dining = accounts.find((a) => a.name === 'Dining')!;

    const openRes = await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 500000, date: '2026-10-01' });
    const origId = openRes.body.transaction.id;

    await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 400000,
        transactionDate: '2026-10-02',
        allocations: [{ targetAccountId: dining.id, amountMinor: 400000 }]
      });

    // Reducing opening balance to 2,000 THB would make Cash = 2,000 - 4,000 = -2,000 THB
    const editRes = await request(app)
      .post(`/api/transactions/${origId}/correct`)
      .set('Cookie', cookie)
      .send({ amountMinor: 200000, date: '2026-10-01' });

    expect(editRes.status).toBe(422);
    expect(editRes.body.error.code).toBe('OVERDRAFT_DISALLOWED');

    const origTx = await prisma.transaction.findUnique({ where: { id: origId } });
    expect(origTx!.voidedAt).toBeNull();
  });

  it('TEST-F13-03 / AC-F13-03: Foreign opening balance edit returns 404 TRANSACTION_NOT_FOUND (BR-10)', async () => {
    const { cookie: cookie1, user: user1 } = await loginAs('demo.user1@example.test');
    const { cookie: cookie2 } = await loginAs('demo.user2@example.test');
    const bank = (await prisma.account.findFirst({ where: { userId: user1.id, name: 'Main Bank Account' } }))!;

    const openRes = await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie1)
      .send({ accountId: bank.id, amountMinor: 500000, date: '2026-10-01' });
    const origId = openRes.body.transaction.id;

    const res = await request(app)
      .post(`/api/transactions/${origId}/correct`)
      .set('Cookie', cookie2)
      .send({ amountMinor: 600000, date: '2026-10-01' });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TRANSACTION_NOT_FOUND');
  });
});
