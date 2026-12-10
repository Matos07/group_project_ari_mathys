import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/db/client.js';
import { seedDatabase } from '../../prisma/seed.js';

describe('F-15: Favorites and Transaction Duplication (FR-26, FR-27, FR-28, BR-10, BR-20)', () => {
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

  async function createSamplePayment(userId: string) {
    const accounts = await prisma.account.findMany({ where: { userId } });
    const bank = accounts.find((a) => a.name === 'Main Bank Account')!;
    const expense = accounts.find((a) => a.type === 'EXPENSE')!;

    return prisma.transaction.create({
      data: {
        userId,
        kind: 'PAYMENT',
        mainAccountId: bank.id,
        totalMinor: 45000,
        transactionDate: '2026-11-15',
        description: 'Monthly internet bill',
        allocations: {
          create: [{ targetAccountId: expense.id, amountMinor: 45000, memo: 'Fiber plan' }]
        }
      },
      include: { allocations: true }
    });
  }

  it('TEST-F15-01 / AC-F15-01: Mark and unmark favorite transaction and list via /favorites and ?favoritesOnly=true', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const tx = await createSamplePayment(user.id);

    // Mark as favorite
    const favRes = await request(app)
      .patch(`/api/transactions/${tx.id}/favorite`)
      .set('Cookie', cookie)
      .send({ isFavorite: true });
    expect(favRes.status).toBe(200);
    expect(favRes.body.transaction.isFavorite).toBe(true);

    // List via GET /api/transactions/favorites
    const listRes = await request(app).get('/api/transactions/favorites').set('Cookie', cookie);
    expect(listRes.status).toBe(200);
    expect(listRes.body.transactions).toHaveLength(1);
    expect(listRes.body.transactions[0].id).toBe(tx.id);
    expect(listRes.body.transactions[0].isFavorite).toBe(true);

    // Also supported via ?favoritesOnly=true
    const queryRes = await request(app)
      .get('/api/transactions?favoritesOnly=true')
      .set('Cookie', cookie);
    expect(queryRes.status).toBe(200);
    expect(queryRes.body.transactions).toHaveLength(1);

    // Unmark favorite
    const unfavRes = await request(app)
      .patch(`/api/transactions/${tx.id}/favorite`)
      .set('Cookie', cookie)
      .send({ isFavorite: false });
    expect(unfavRes.status).toBe(200);
    expect(unfavRes.body.transaction.isFavorite).toBe(false);

    const afterListRes = await request(app).get('/api/transactions/favorites').set('Cookie', cookie);
    expect(afterListRes.status).toBe(200);
    expect(afterListRes.body.transactions).toHaveLength(0);
  });

  it('TEST-F15-02 / AC-F15-02: GET /api/transactions/:id/duplicate returns unsaved draft without persisting to DB', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const tx = await createSamplePayment(user.id);
    const countBefore = await prisma.transaction.count({ where: { userId: user.id } });

    const dupRes = await request(app)
      .get(`/api/transactions/${tx.id}/duplicate`)
      .set('Cookie', cookie);

    expect(dupRes.status).toBe(200);
    expect(dupRes.body.draft).toBeDefined();
    expect(dupRes.body.draft.kind).toBe('PAYMENT');
    expect(dupRes.body.draft.mainAccountId).toBe(tx.mainAccountId);
    expect(dupRes.body.draft.totalMinor).toBe(45000);
    expect(dupRes.body.draft.description).toBe('Monthly internet bill');
    expect(dupRes.body.draft.transactionDate).toBe(new Date().toISOString().slice(0, 10));
    expect(dupRes.body.draft.allocations).toEqual([
      {
        targetAccountId: tx.allocations[0].targetAccountId,
        amountMinor: 45000,
        memo: 'Fiber plan'
      }
    ]);

    const countAfter = await prisma.transaction.count({ where: { userId: user.id } });
    expect(countAfter).toBe(countBefore);
  });

  it('TEST-F15-03 / AC-F15-03: Enforces owner isolation (404 on foreign transaction) and auth (401)', async () => {
    const user1 = await loginAs('demo.user1@example.test');
    const tx = await createSamplePayment(user1.user.id);
    const user2 = await loginAs('demo.user2@example.test');

    const foreignFav = await request(app)
      .patch(`/api/transactions/${tx.id}/favorite`)
      .set('Cookie', user2.cookie)
      .send({ isFavorite: true });
    expect(foreignFav.status).toBe(404);

    const foreignDup = await request(app)
      .get(`/api/transactions/${tx.id}/duplicate`)
      .set('Cookie', user2.cookie);
    expect(foreignDup.status).toBe(404);

    const unauthFav = await request(app).get('/api/transactions/favorites');
    expect(unauthFav.status).toBe(401);
  });

  it('rejects non-boolean isFavorite payload with 400 INVALID_INPUT', async () => {
    const { cookie, user } = await loginAs('demo.user1@example.test');
    const tx = await createSamplePayment(user.id);

    const res = await request(app)
      .patch(`/api/transactions/${tx.id}/favorite`)
      .set('Cookie', cookie)
      .send({ isFavorite: 'yes' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_INPUT');
  });

  it('serves overview page with favorites filter and duplicate action controls (NFR-10)', async () => {
    const res = await request(app).get('/overview');
    expect(res.status).toBe(200);
    expect(res.text).toContain('historyFilterFavorites');
    expect(res.text).toContain('toggleFavoriteTransaction');
    expect(res.text).toContain('duplicateTransaction');
  });
});
