import request from 'supertest';
import crypto from 'node:crypto';
import { createApp } from '../src/app.js';
import { prisma } from '../src/db/client.js';
import { seedDatabase } from '../prisma/seed.js';

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, idx))];
}

export async function runNfr11Benchmark(txCount = 5000, iterations = 50) {
  const app = createApp();
  const testPassword = process.env.SEED_PASSWORD || 'Password123!';

  await prisma.allocationLine.deleteMany({});
  await prisma.transaction.deleteMany({});
  await seedDatabase(prisma, testPassword);

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'demo.user1@example.test', password: testPassword });
  const cookie = loginRes.headers['set-cookie'];
  const userId = loginRes.body.user.id;

  const accounts = await prisma.account.findMany({ where: { userId } });
  const card = accounts.find((a) => a.name === 'Credit Card')!;
  const dining = accounts.find((a) => a.name === 'Dining')!;

  const txRows: Array<{
    id: string;
    userId: string;
    kind: 'PAYMENT';
    mainAccountId: string;
    totalMinor: number;
    transactionDate: string;
    description: string;
  }> = [];
  const lineRows: Array<{
    id: string;
    transactionId: string;
    targetAccountId: string;
    amountMinor: number;
    memo: string;
  }> = [];

  for (let i = 0; i < txCount; i++) {
    const txId = `bench-${i}-${crypto.randomUUID().slice(0, 8)}`;
    const day = String((i % 28) + 1).padStart(2, '0');
    const month = String((i % 10) + 1).padStart(2, '0');
    txRows.push({
      id: txId,
      userId,
      kind: 'PAYMENT',
      mainAccountId: card.id,
      totalMinor: 10000 + (i % 500),
      transactionDate: `2026-${month}-${day}`,
      description: `Benchmark tx #${i}`
    });
    lineRows.push({
      id: `bench-line-${i}-${crypto.randomUUID().slice(0, 8)}`,
      transactionId: txId,
      targetAccountId: dining.id,
      amountMinor: 10000 + (i % 500),
      memo: `Line #${i}`
    });
  }

  await prisma.transaction.createMany({ data: txRows });
  await prisma.allocationLine.createMany({ data: lineRows });

  const historyLatencies: number[] = [];
  const summaryLatencies: number[] = [];

  for (let i = 0; i < iterations; i++) {
    const t0 = performance.now();
    const hRes = await request(app).get('/api/transactions?page=1&pageSize=20').set('Cookie', cookie);
    const t1 = performance.now();
    if (hRes.status !== 200) throw new Error(`History failed: ${hRes.status}`);
    historyLatencies.push(t1 - t0);

    const s0 = performance.now();
    const sRes = await request(app)
      .get('/api/summary/income-expense?fromDate=2026-01-01&toDate=2026-12-31')
      .set('Cookie', cookie);
    const s1 = performance.now();
    if (sRes.status !== 200) throw new Error(`Summary failed: ${sRes.status}`);
    summaryLatencies.push(s1 - s0);
  }

  historyLatencies.sort((a, b) => a - b);
  summaryLatencies.sort((a, b) => a - b);

  return {
    txCount,
    iterations,
    historyP50Ms: Number(percentile(historyLatencies, 50).toFixed(2)),
    historyP95Ms: Number(percentile(historyLatencies, 95).toFixed(2)),
    summaryP50Ms: Number(percentile(summaryLatencies, 50).toFixed(2)),
    summaryP95Ms: Number(percentile(summaryLatencies, 95).toFixed(2))
  };
}

const isDirectRun = process.argv[1]?.includes('benchmark_nfr11');
if (isDirectRun) {
  runNfr11Benchmark()
    .then((res) => {
      console.log('NFR-11 Benchmark Result:', JSON.stringify(res, null, 2));
      process.exit(res.historyP95Ms <= 500 && res.summaryP95Ms <= 500 ? 0 : 1);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
