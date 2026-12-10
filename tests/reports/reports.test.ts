import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';

describe('F-17: Financial Reports (Monthly Income/Expense/Net & Outstanding Loans)', () => {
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

  it('TEST-F17-01 / AC-F17-01: GET /api/reports/monthly?year=2026 aggregates 12 monthly buckets excluding transfers, loans, and voided transactions', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const wallet = accounts.find((a) => a.name === 'Wallet')!;
    const salary = accounts.find((a) => a.type === 'INCOME')!;
    const expense = accounts.find((a) => a.type === 'EXPENSE')!;

    // Oct 2026: Salary 30,000 THB, Expense 1,200 THB
    await prisma.transaction.create({
      data: {
        userId: user.id,
        kind: 'RECEIPT',
        mainAccountId: bank.id,
        totalMinor: 3000000,
        transactionDate: '2026-10-05',
        description: 'October Salary',
        allocations: { create: [{ targetAccountId: salary.id, amountMinor: 3000000 }] }
      }
    });
    await prisma.transaction.create({
      data: {
        userId: user.id,
        kind: 'PAYMENT',
        mainAccountId: bank.id,
        totalMinor: 120000,
        transactionDate: '2026-10-12',
        description: 'Groceries',
        allocations: { create: [{ targetAccountId: expense.id, amountMinor: 120000 }] }
      }
    });
    // Oct 2026 Transfer (must be excluded from income/expense)
    await prisma.transaction.create({
      data: {
        userId: user.id,
        kind: 'PAYMENT',
        mainAccountId: bank.id,
        totalMinor: 500000,
        transactionDate: '2026-10-15',
        description: 'Transfer to Wallet',
        allocations: { create: [{ targetAccountId: wallet.id, amountMinor: 500000 }] }
      }
    });
    // Nov 2026: Voided expense (must be excluded)
    await prisma.transaction.create({
      data: {
        userId: user.id,
        kind: 'PAYMENT',
        mainAccountId: bank.id,
        totalMinor: 90000,
        transactionDate: '2026-11-01',
        description: 'Voided purchase',
        voidedAt: new Date(),
        allocations: { create: [{ targetAccountId: expense.id, amountMinor: 90000 }] }
      }
    });
    // Nov 2026: Valid expense 500 THB
    await prisma.transaction.create({
      data: {
        userId: user.id,
        kind: 'PAYMENT',
        mainAccountId: bank.id,
        totalMinor: 50000,
        transactionDate: '2026-11-05',
        description: 'Internet',
        allocations: { create: [{ targetAccountId: expense.id, amountMinor: 50000 }] }
      }
    });

    const res = await request(app).get('/api/reports/monthly?year=2026').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.year).toBe(2026);
    expect(res.body.months).toHaveLength(12);

    const oct = res.body.months.find((m: any) => m.month === '2026-10');
    expect(oct.incomeMinor).toBe(3000000);
    expect(oct.expenseMinor).toBe(120000);
    expect(oct.netMinor).toBe(2880000);

    const nov = res.body.months.find((m: any) => m.month === '2026-11');
    expect(nov.incomeMinor).toBe(0);
    expect(nov.expenseMinor).toBe(50000);
    expect(nov.netMinor).toBe(-50000);
  });

  it('TEST-F17-02 / AC-F17-02: GET /api/reports/loans returns LOAN_TAKEN and LOAN_GIVEN balances matching derived account balances', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const card = accounts.find((a) => a.type === 'LOAN_TAKEN')!;
    const loanGiven = accounts.find((a) => a.type === 'LOAN_GIVEN')!;

    // Borrow 10,000 THB on Credit Card
    await prisma.transaction.create({
      data: {
        userId: user.id,
        kind: 'RECEIPT',
        mainAccountId: bank.id,
        totalMinor: 1000000,
        transactionDate: '2026-11-02',
        description: 'Loan draw',
        allocations: { create: [{ targetAccountId: card.id, amountMinor: 1000000 }] }
      }
    });
    // Lend 3,000 THB and receive 1,000 THB repayment -> 2,000 THB owed
    await prisma.transaction.create({
      data: {
        userId: user.id,
        kind: 'PAYMENT',
        mainAccountId: bank.id,
        totalMinor: 300000,
        transactionDate: '2026-11-03',
        description: 'Lend to friend',
        allocations: { create: [{ targetAccountId: loanGiven.id, amountMinor: 300000 }] }
      }
    });
    await prisma.transaction.create({
      data: {
        userId: user.id,
        kind: 'RECEIPT',
        mainAccountId: bank.id,
        totalMinor: 100000,
        transactionDate: '2026-11-05',
        description: 'Partial repayment',
        allocations: { create: [{ targetAccountId: loanGiven.id, amountMinor: 100000 }] }
      }
    });

    const loansRes = await request(app).get('/api/reports/loans').set('Cookie', cookie);
    expect(loansRes.status).toBe(200);
    expect(loansRes.body.totalDebtMinor).toBe(1000000);
    expect(loansRes.body.totalOwedMinor).toBe(200000);

    const cardRow = loansRes.body.loansTaken.find((a: any) => a.id === card.id);
    const givenRow = loansRes.body.loansGiven.find((a: any) => a.id === loanGiven.id);
    expect(cardRow.balanceMinor).toBe(1000000);
    expect(givenRow.balanceMinor).toBe(200000);
  });

  it('TEST-F17-03 / AC-F17-03: Enforces USER role (403 Admin, 401 unauth) and user isolation (BR-10)', async () => {
    const admin = await loginAs('demo.admin@example.test');
    const user2 = await loginAs('demo.user2@example.test');

    const unauthMonthly = await request(app).get('/api/reports/monthly?year=2026');
    expect(unauthMonthly.status).toBe(401);

    const unauthLoans = await request(app).get('/api/reports/loans');
    expect(unauthLoans.status).toBe(401);

    const adminMonthly = await request(app)
      .get('/api/reports/monthly?year=2026')
      .set('Cookie', admin.cookie);
    expect(adminMonthly.status).toBe(403);

    const adminLoans = await request(app)
      .get('/api/reports/loans')
      .set('Cookie', admin.cookie);
    expect(adminLoans.status).toBe(403);

    const user2Loans = await request(app)
      .get('/api/reports/loans')
      .set('Cookie', user2.cookie);
    expect(user2Loans.status).toBe(200);
    expect(user2Loans.body.totalDebtMinor).toBe(0);
    expect(user2Loans.body.totalOwedMinor).toBe(0);
  });

  it('serves overview page with Reports section and tables (NFR-10)', async () => {
    const res = await request(app).get('/overview');
    expect(res.status).toBe(200);
    expect(res.text).toContain('monthlyReportTableBody');
    expect(res.text).toContain('loansReportSection');
    expect(res.text).toContain('fetchReports');
  });
});
