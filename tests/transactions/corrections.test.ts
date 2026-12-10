import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';
import { overviewHtml } from '../../src/views/overviewHtml.js';

describe('F-12: Transaction Corrections UI Controls', () => {
  it('TEST-F12-UI: overviewHtml includes Correct Transaction modal (hidden by default with modal-card) and VOIDED audit badge', () => {
    expect(overviewHtml).toContain('id="correctTransactionModal" class="modal-overlay" style="display: none;"');
    expect(overviewHtml).toContain('class="modal-card" style="max-width: 560px;"');
    expect(overviewHtml).toContain('VOIDED');
  });
});

describe('F-12: Transaction Corrections with Audit Trail (FR-20, BR-19, NFR-03)', () => {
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

  it('TEST-F12-01 & TEST-F12-02 / AC-F12-01 & AC-F12-02: Correct payment atomically voids original, updates balances/summary, and preserves audit trail', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const dining = accounts.find((a) => a.name === 'Dining')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 500000, date: '2026-10-01' });

    const payRes = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 100000,
        transactionDate: '2026-10-05',
        description: 'Dinner typo',
        allocations: [{ targetAccountId: dining.id, amountMinor: 100000, memo: 'Dinner' }]
      });
    expect(payRes.status).toBe(201);
    const originalId = payRes.body.transaction.id;

    // Correct 1,000 THB -> 1,200 THB
    const correctRes = await request(app)
      .post(`/api/transactions/${originalId}/correct`)
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 120000,
        transactionDate: '2026-10-05',
        description: 'Dinner corrected',
        allocations: [{ targetAccountId: dining.id, amountMinor: 120000, memo: 'Dinner fixed' }]
      });

    expect(correctRes.status).toBe(201);
    expect(correctRes.body.voidedTransactionId).toBe(originalId);
    const replacementId = correctRes.body.replacementTransaction.id;
    expect(replacementId).toBeTruthy();

    // Balances reflect 5000 - 1200 = 3800 THB (not 5000 - 1000 - 1200)
    const overviewRes = await request(app).get('/api/accounts').set('Cookie', cookie);
    const updatedBank = overviewRes.body.accounts.find((a: any) => a.id === bank.id);
    expect(updatedBank.balanceMinor).toBe(380000);

    // Summary reflects 1,200 THB only
    const summaryRes = await request(app)
      .get('/api/summary/income-expense?fromDate=2026-10-01&toDate=2026-10-31')
      .set('Cookie', cookie);
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.expenseMinor).toBe(120000);

    // History keeps both original (voided) and replacement visible with audit links (BR-19)
    const historyRes = await request(app).get('/api/transactions').set('Cookie', cookie);
    expect(historyRes.status).toBe(200);
    const origRow = historyRes.body.transactions.find((t: any) => t.id === originalId);
    const replRow = historyRes.body.transactions.find((t: any) => t.id === replacementId);
    expect(origRow).toBeDefined();
    expect(origRow.voidedAt).toBeTruthy();
    expect(origRow.replacedById).toBe(replacementId);
    expect(replRow).toBeDefined();
    expect(replRow.voidedAt).toBeNull();
    expect(replRow.replacesId).toBe(originalId);
  });

  it('TEST-F12-03 / AC-F12-03: Reject double-correction on already voided transaction with 409 TRANSACTION_ALREADY_VOIDED', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const dining = accounts.find((a) => a.name === 'Dining')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 500000, date: '2026-10-01' });

    const payRes = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 100000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 100000 }]
      });
    const originalId = payRes.body.transaction.id;

    const first = await request(app)
      .post(`/api/transactions/${originalId}/correct`)
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 110000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 110000 }]
      });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post(`/api/transactions/${originalId}/correct`)
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 120000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 120000 }]
      });
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('TRANSACTION_ALREADY_VOIDED');
  });

  it('TEST-F12-04 / AC-F12-04: Atomic rollback when replacement would overdraw Cash — original stays active', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const dining = accounts.find((a) => a.name === 'Dining')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 200000, date: '2026-10-01' });

    const payRes = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 100000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 100000 }]
      });
    const originalId = payRes.body.transaction.id;

    // Attempt to correct 1,000 THB -> 3,000 THB when bank only has 2,000 THB
    const badCorrect = await request(app)
      .post(`/api/transactions/${originalId}/correct`)
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 300000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 300000 }]
      });

    expect(badCorrect.status).toBe(422);
    expect(badCorrect.body.error.code).toBe('OVERDRAFT_DISALLOWED');

    // Original must NOT be voided (NFR-03)
    const origTx = await prisma.transaction.findUnique({ where: { id: originalId } });
    expect((origTx as any).voidedAt).toBeNull();
  });

  it('TEST-F12-05 / AC-F12-05: Foreign transaction correction returns 404 TRANSACTION_NOT_FOUND (BR-10)', async () => {
    const { cookie: cookie1, user: user1 } = await loginAs('demo.user1@example.test');
    const { cookie: cookie2 } = await loginAs('demo.user2@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user1.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const dining = accounts.find((a) => a.name === 'Dining')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie1)
      .send({ accountId: bank.id, amountMinor: 200000, date: '2026-10-01' });

    const payRes = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie1)
      .send({
        mainAccountId: bank.id,
        totalMinor: 50000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 50000 }]
      });
    const originalId = payRes.body.transaction.id;

    const res = await request(app)
      .post(`/api/transactions/${originalId}/correct`)
      .set('Cookie', cookie2)
      .send({
        mainAccountId: bank.id,
        totalMinor: 60000,
        transactionDate: '2026-10-05',
        allocations: [{ targetAccountId: dining.id, amountMinor: 60000 }]
      });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TRANSACTION_NOT_FOUND');
  });
});
