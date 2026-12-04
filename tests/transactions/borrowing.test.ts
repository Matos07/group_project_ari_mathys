import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';

describe('F-10: Borrowing (New Loan Taken via Receipt Allocation)', () => {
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

  it('TEST-F10-01 / AC-F10-01: Receipt targeting LOAN_TAKEN increases cash balance and debt without counting as income', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const card = accounts.find((a) => a.name === 'Credit Card')!;

    // Seed initial bank balance 5,000.00 THB (500,000 satang)
    await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({
        accountId: bank.id,
        amountMinor: 500000,
        transactionDate: '2026-11-01'
      });

    // Borrow 10,000.00 THB (1,000,000 satang) into Bank from Credit Card
    const res = await request(app)
      .post('/api/transactions/receipt')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 1000000,
        transactionDate: '2026-11-10',
        description: 'Cash advance / personal loan',
        allocations: [{ targetAccountId: card.id, amountMinor: 1000000, memo: 'Loan draw' }]
      });

    expect(res.status).toBe(201);

    const accRes = await request(app).get('/api/accounts').set('Cookie', cookie);
    expect(accRes.status).toBe(200);
    const updatedBank = accRes.body.accounts.find((a: any) => a.id === bank.id);
    const updatedCard = accRes.body.accounts.find((a: any) => a.id === card.id);
    expect(updatedBank.balanceMinor).toBe(1500000);
    expect(updatedCard.balanceMinor).toBe(1000000);

    const summaryRes = await request(app).get('/api/summary/income-expense').set('Cookie', cookie);
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.totalIncomeMinor).toBe(0);
    expect(summaryRes.body.totalExpenseMinor).toBe(0);
  });

  it('TEST-F10-02 / AC-F10-02: Mixed receipt (INCOME + LOAN_TAKEN) counts only INCOME line in summary', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const salary = accounts.find((a) => a.name === 'Salary')!;
    const card = accounts.find((a) => a.name === 'Credit Card')!;

    const res = await request(app)
      .post('/api/transactions/receipt')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 1500000,
        transactionDate: '2026-11-12',
        description: 'Salary + Loan draw',
        allocations: [
          { targetAccountId: salary.id, amountMinor: 500000, memo: 'Bonus' },
          { targetAccountId: card.id, amountMinor: 1000000, memo: 'Borrowing' }
        ]
      });

    expect(res.status).toBe(201);

    const accRes = await request(app).get('/api/accounts').set('Cookie', cookie);
    const updatedBank = accRes.body.accounts.find((a: any) => a.id === bank.id);
    const updatedCard = accRes.body.accounts.find((a: any) => a.id === card.id);
    expect(updatedBank.balanceMinor).toBe(1500000);
    expect(updatedCard.balanceMinor).toBe(1000000);

    const summaryRes = await request(app).get('/api/summary/income-expense').set('Cookie', cookie);
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.totalIncomeMinor).toBe(500000);
    expect(summaryRes.body.totalExpenseMinor).toBe(0);
  });

  it('TEST-F10-03 / AC-F10-03: Rejects archived LOAN_TAKEN target with 422 ACCOUNT_ARCHIVED (BR-11)', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const card = accounts.find((a) => a.name === 'Credit Card')!;

    await request(app)
      .patch(`/api/accounts/${card.id}`)
      .set('Cookie', cookie)
      .send({ isActive: false });

    const beforeCount = await prisma.transaction.count({ where: { userId: user.id } });

    const res = await request(app)
      .post('/api/transactions/receipt')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank.id,
        totalMinor: 500000,
        transactionDate: '2026-11-12',
        allocations: [{ targetAccountId: card.id, amountMinor: 500000 }]
      });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('ACCOUNT_ARCHIVED');

    const afterCount = await prisma.transaction.count({ where: { userId: user.id } });
    expect(afterCount).toBe(beforeCount);
  });

  it('serves overview page with LOAN_TAKEN included in Receive Money target options', async () => {
    const res = await request(app).get('/overview');
    expect(res.status).toBe(200);
    expect(res.text).toContain("a.type === 'INCOME' || a.type === 'LOAN_GIVEN' || a.type === 'LOAN_TAKEN'");
  });
});
