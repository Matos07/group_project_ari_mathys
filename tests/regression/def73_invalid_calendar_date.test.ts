import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import type { Request, Response, NextFunction } from 'express';

vi.mock('../../src/middleware/auth.js', () => ({
  requireAuth: (req: Request, _res: Response, next: NextFunction) => {
    req.user = {
      id: 'user-1',
      email: 'demo.user1@example.test',
      displayName: 'User One',
      role: 'USER'
    };
    req.sessionId = 'test-session-id';
    next();
  },
  requireRole:
    (...roles: string[]) =>
    (req: Request, res: Response, next: NextFunction) => {
      if (!req.user || !roles.includes(req.user.role)) {
        res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Forbidden' } });
        return;
      }
      next();
    }
}));

vi.mock('../../src/db/client.js', () => ({
  prisma: {
    account: {
      findUnique: vi.fn().mockResolvedValue(null),
      findMany: vi.fn().mockResolvedValue([])
    },
    transaction: {
      findMany: vi.fn().mockResolvedValue([])
    },
    allocationLine: {
      findMany: vi.fn().mockResolvedValue([])
    }
  }
}));

import { createApp } from '../../src/app.js';

describe('Regression #73 (UAT-DEF-01): Reject non-existent calendar dates (BR-09)', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('POST /api/transactions/payment rejects impossible date 2026-02-30 with 400 INVALID_DATE', async () => {
    const res = await request(app)
      .post('/api/transactions/payment')
      .send({
        mainAccountId: 'acc-wallet',
        totalMinor: 100,
        transactionDate: '2026-02-30',
        allocations: [{ targetAccountId: 'acc-dining', amountMinor: 100 }]
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_DATE');
  });

  it('POST /api/transactions/receipt rejects impossible date 2026-04-31 with 400 INVALID_DATE', async () => {
    const res = await request(app)
      .post('/api/transactions/receipt')
      .send({
        mainAccountId: 'acc-bank',
        totalMinor: 100,
        transactionDate: '2026-04-31',
        allocations: [{ targetAccountId: 'acc-salary', amountMinor: 100 }]
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_DATE');
  });

  it('POST /api/transactions/opening-balance rejects impossible date 2026-02-30 with 400 INVALID_DATE', async () => {
    const res = await request(app)
      .post('/api/transactions/opening-balance')
      .send({
        accountId: 'acc-bank',
        amountMinor: 1000,
        date: '2026-02-30'
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_DATE');
  });

  it('GET /api/summary/income-expense rejects impossible fromDate=2026-02-30 with 400 INVALID_DATE', async () => {
    const res = await request(app)
      .get('/api/summary/income-expense?fromDate=2026-02-30');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_DATE');
  });

  it('GET /api/summary/income-expense rejects impossible toDate=2026-04-31 with 400 INVALID_DATE', async () => {
    const res = await request(app)
      .get('/api/summary/income-expense?toDate=2026-04-31');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_DATE');
  });
});
