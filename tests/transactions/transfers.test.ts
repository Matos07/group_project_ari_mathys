import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';

describe('F-11: Transfers Between Cash/Bank Accounts (FR-19, BR-03, BR-04, BR-05, BR-07, BR-11)', () => {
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

  it('TEST-F11-01 / AC-F11-01: Transfer via Payment (Bank -> Wallet) returns 201, updates balances, and excludes from summary', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const wallet = accounts.find((a) => a.name === 'Wallet')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 1000000, date: '2026-11-01' });

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: wallet.id, amountMinor: 50000, date: '2026-11-01' });

    const res = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 200000,
        transactionDate: '2026-11-10',
        description: 'ATM withdrawal to Wallet',
        allocations: [{ targetAccountId: wallet.id, amountMinor: 200000, memo: 'Cash transfer' }]
      });

    expect(res.status).toBe(201);

    const accRes = await request(app).get('/api/accounts').set('Cookie', cookie);
    const updatedBank = accRes.body.accounts.find((a: any) => a.id === bank.id);
    const updatedWallet = accRes.body.accounts.find((a: any) => a.id === wallet.id);
    expect(updatedBank.balanceMinor).toBe(800000);
    expect(updatedWallet.balanceMinor).toBe(250000);

    const summaryRes = await request(app).get('/api/summary/income-expense').set('Cookie', cookie);
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.incomeMinor).toBe(0);
    expect(summaryRes.body.expenseMinor).toBe(0);
  });

  it('TEST-F11-02 / AC-F11-02: Transfer via Receipt (Bank <- Wallet) returns 201, updates balances, and excludes from summary', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const wallet = accounts.find((a) => a.name === 'Wallet')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 800000, date: '2026-11-01' });

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: wallet.id, amountMinor: 250000, date: '2026-11-01' });

    const res = await request(app)
      .post('/api/transactions/receipt')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 100000,
        transactionDate: '2026-11-11',
        description: 'Deposit cash from Wallet to Bank',
        allocations: [{ targetAccountId: wallet.id, amountMinor: 100000, memo: 'Cash deposit' }]
      });

    expect(res.status).toBe(201);

    const accRes = await request(app).get('/api/accounts').set('Cookie', cookie);
    const updatedBank = accRes.body.accounts.find((a: any) => a.id === bank.id);
    const updatedWallet = accRes.body.accounts.find((a: any) => a.id === wallet.id);
    expect(updatedBank.balanceMinor).toBe(900000);
    expect(updatedWallet.balanceMinor).toBe(150000);

    const summaryRes = await request(app).get('/api/summary/income-expense').set('Cookie', cookie);
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.incomeMinor).toBe(0);
    expect(summaryRes.body.expenseMinor).toBe(0);
  });

  it('TEST-F11-03 / AC-F11-03: Rejects self-transfer (targetAccountId === mainAccountId) with 422 SELF_TARGET_DISALLOWED (BR-04)', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 500000, date: '2026-11-01' });

    const res = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 100000,
        transactionDate: '2026-11-11',
        allocations: [{ targetAccountId: bank.id, amountMinor: 100000 }]
      });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('SELF_TARGET_DISALLOWED');
  });

  it('TEST-F11-04 / AC-F11-04: Rejects overdraft on transfer via Receipt with 422 OVERDRAFT_DISALLOWED (BR-07)', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const wallet = accounts.find((a) => a.name === 'Wallet')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: wallet.id, amountMinor: 50000, date: '2026-11-01' });

    const beforeCount = await prisma.transaction.count({ where: { userId: user.id } });

    const res = await request(app)
      .post('/api/transactions/receipt')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 100000,
        transactionDate: '2026-11-12',
        allocations: [{ targetAccountId: wallet.id, amountMinor: 100000 }]
      });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('OVERDRAFT_DISALLOWED');

    const afterCount = await prisma.transaction.count({ where: { userId: user.id } });
    expect(afterCount).toBe(beforeCount);
  });

  it('rejects archived CASH target account on transfer with 422 ACCOUNT_ARCHIVED (BR-11)', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const wallet = accounts.find((a) => a.name === 'Wallet')!;

    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({ accountId: bank.id, amountMinor: 500000, date: '2026-11-01' });

    await request(app)
      .patch(`/api/accounts/${wallet.id}`)
      .set('Cookie', cookie)
      .send({ isActive: false });

    const res = await request(app)
      .post('/api/transactions/payment')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 100000,
        transactionDate: '2026-11-12',
        allocations: [{ targetAccountId: wallet.id, amountMinor: 100000 }]
      });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('ACCOUNT_ARCHIVED');
  });

  it('serves overview page with CASH transfer targets in both Payment and Receipt modals', async () => {
    const res = await request(app).get('/overview');
    expect(res.status).toBe(200);
    expect(res.text).toContain('(Transfer)');
  });
});
