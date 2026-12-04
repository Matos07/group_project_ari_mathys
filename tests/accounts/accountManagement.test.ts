import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';

describe('F-08: Account Management (Create, Rename, Archive)', () => {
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

  it('TEST-F08-01 / AC-F08-01: POST /api/accounts creates account with isActive=true and balanceMinor=0', async () => {
    const { cookie } = await loginAs('demo.user1@example.test');

    const createRes = await request(app)
      .post('/api/accounts')
      .set('Cookie', cookie)
      .send({ type: 'CASH', subtype: 'BANK', name: '  Savings  ' });

    expect(createRes.status).toBe(201);
    expect(createRes.body.account).toMatchObject({
      type: 'CASH',
      subtype: 'BANK',
      name: 'Savings',
      isActive: true,
      balanceMinor: 0
    });
    expect(typeof createRes.body.account.id).toBe('string');

    const listRes = await request(app)
      .get('/api/accounts')
      .set('Cookie', cookie);

    expect(listRes.status).toBe(200);
    const created = listRes.body.accounts.find((a: any) => a.id === createRes.body.account.id);
    expect(created).toBeDefined();
    expect(created.name).toBe('Savings');
    expect(created.balanceMinor).toBe(0);
    expect(created.isActive).toBe(true);
  });

  it('TEST-F08-02 / AC-F08-02: Rejects case-insensitive duplicate account name with 409 DUPLICATE_ACCOUNT_NAME (BR-14)', async () => {
    const { cookie } = await loginAs('demo.user1@example.test');

    const res = await request(app)
      .post('/api/accounts')
      .set('Cookie', cookie)
      .send({ type: 'CASH', subtype: 'BANK', name: 'main bank account' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_ACCOUNT_NAME');
  });

  it('TEST-F08-03 / AC-F08-03: Rejects invalid type/subtype pairing and invalid names with 400 INVALID_INPUT', async () => {
    const { cookie } = await loginAs('demo.user1@example.test');

    const badPair = await request(app)
      .post('/api/accounts')
      .set('Cookie', cookie)
      .send({ type: 'INCOME', subtype: 'WALLET', name: 'Side Income' });

    expect(badPair.status).toBe(400);
    expect(badPair.body.error.code).toBe('INVALID_INPUT');

    const emptyName = await request(app)
      .post('/api/accounts')
      .set('Cookie', cookie)
      .send({ type: 'CASH', subtype: 'WALLET', name: '   ' });

    expect(emptyName.status).toBe(400);
    expect(emptyName.body.error.code).toBe('INVALID_INPUT');

    const longName = await request(app)
      .post('/api/accounts')
      .set('Cookie', cookie)
      .send({ type: 'CASH', subtype: 'WALLET', name: 'A'.repeat(81) });

    expect(longName.status).toBe(400);
    expect(longName.body.error.code).toBe('INVALID_INPUT');
  });

  it('TEST-F08-04 / AC-F08-04: PATCH /api/accounts/:id renames own account and enforces case-insensitive uniqueness', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const bank = await prisma.account.findFirst({ where: { userId: user.id, name: 'Main Bank Account' } });
    expect(bank).toBeTruthy();

    const dupRes = await request(app)
      .patch(`/api/accounts/${bank!.id}`)
      .set('Cookie', cookie)
      .send({ name: 'wallet' });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('DUPLICATE_ACCOUNT_NAME');

    const patchRes = await request(app)
      .patch(`/api/accounts/${bank!.id}`)
      .set('Cookie', cookie)
      .send({ name: 'Updated Bank' });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.account.name).toBe('Updated Bank');

    const dbUpdated = await prisma.account.findUnique({ where: { id: bank!.id } });
    expect(dbUpdated?.name).toBe('Updated Bank');
  });

  it('TEST-F08-05 / AC-F08-05: PATCH /api/accounts/:id rejects type/subtype modification with 422 ACCOUNT_TYPE_IMMUTABLE (BR-13)', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const bank = await prisma.account.findFirst({ where: { userId: user.id, name: 'Main Bank Account' } });

    const res = await request(app)
      .patch(`/api/accounts/${bank!.id}`)
      .set('Cookie', cookie)
      .send({ type: 'EXPENSE' });

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('ACCOUNT_TYPE_IMMUTABLE');
  });

  it('TEST-F08-06 / AC-F08-06: Archiving an account returns 200 and blocks new transactions with 422 ACCOUNT_ARCHIVED (BR-11)', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const salary = await prisma.account.findFirst({ where: { userId: user.id, name: 'Salary' } });
    const bank = await prisma.account.findFirst({ where: { userId: user.id, name: 'Main Bank Account' } });
    const wallet = await prisma.account.findFirst({ where: { userId: user.id, name: 'Wallet' } });

    // Archive Salary (target account) and Wallet (main account)
    const archiveSalary = await request(app)
      .patch(`/api/accounts/${salary!.id}`)
      .set('Cookie', cookie)
      .send({ isActive: false });

    expect(archiveSalary.status).toBe(200);
    expect(archiveSalary.body.account.isActive).toBe(false);

    const archiveWallet = await request(app)
      .patch(`/api/accounts/${wallet!.id}`)
      .set('Cookie', cookie)
      .send({ isActive: false });

    expect(archiveWallet.status).toBe(200);

    // Default GET /api/accounts excludes archived; ?includeArchived=true includes them
    const activeOnly = await request(app).get('/api/accounts').set('Cookie', cookie);
    expect(activeOnly.body.accounts.some((a: any) => a.id === salary!.id)).toBe(false);

    const withArchived = await request(app).get('/api/accounts?includeArchived=true').set('Cookie', cookie);
    const archivedItem = withArchived.body.accounts.find((a: any) => a.id === salary!.id);
    expect(archivedItem).toBeDefined();
    expect(archivedItem.isActive).toBe(false);

    const beforeCount = await prisma.transaction.count({ where: { userId: user.id } });

    // Receipt referencing archived target account
    const receiptRes = await request(app)
      .post('/api/transactions/receipt')
      .set('Cookie', cookie)
      .send({
        mainAccountId: bank!.id,
        totalMinor: 10000,
        transactionDate: '2026-11-20',
        allocations: [{ targetAccountId: salary!.id, amountMinor: 10000 }]
      });

    expect(receiptRes.status).toBe(422);
    expect(receiptRes.body.error.code).toBe('ACCOUNT_ARCHIVED');

    // Opening balance referencing archived account
    const obRes = await request(app)
      .post('/api/transactions/opening-balance')
      .set('Cookie', cookie)
      .send({
        accountId: wallet!.id,
        amountMinor: 10000,
        transactionDate: '2026-11-20'
      });

    expect(obRes.status).toBe(422);
    expect(obRes.body.error.code).toBe('ACCOUNT_ARCHIVED');

    const afterCount = await prisma.transaction.count({ where: { userId: user.id } });
    expect(afterCount).toBe(beforeCount);
  });

  it('TEST-F08-07 / AC-F08-07: Enforces cross-user 404 (BR-10), admin 403 (BR-16), and unauth 401 (NFR-01)', async () => {
    const user1 = await loginAs('demo.user1@example.test');
    const user2 = await loginAs('demo.user2@example.test');
    const admin = await loginAs('demo.admin@example.test');

    const user1Bank = await prisma.account.findFirst({ where: { userId: user1.user.id, name: 'Main Bank Account' } });

    const crossPatch = await request(app)
      .patch(`/api/accounts/${user1Bank!.id}`)
      .set('Cookie', user2.cookie)
      .send({ name: 'Hacked' });
    expect(crossPatch.status).toBe(404);
    expect(crossPatch.body.error.code).toBe('ACCOUNT_NOT_FOUND');

    const adminCreate = await request(app)
      .post('/api/accounts')
      .set('Cookie', admin.cookie)
      .send({ type: 'CASH', subtype: 'WALLET', name: 'Admin Wallet' });
    expect(adminCreate.status).toBe(403);
    expect(adminCreate.body.error.code).toBe('FORBIDDEN_ADMIN_FINANCIAL_ACCESS');

    const unauthCreate = await request(app)
      .post('/api/accounts')
      .send({ type: 'CASH', subtype: 'WALLET', name: 'Anon Wallet' });
    expect(unauthCreate.status).toBe(401);
  });

  it('serves overview page containing account management UI controls (Create, Rename, Archive)', async () => {
    const res = await request(app).get('/overview');
    expect(res.status).toBe(200);
    expect(res.text).toContain('openCreateAccountModal');
    expect(res.text).toContain('openRenameAccountModal');
    expect(res.text).toContain('archiveAccount');
  });
});
