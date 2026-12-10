import { describe, it, expect } from 'vitest';
import { overviewHtml } from '../../src/views/overviewHtml.js';
import { adminUsersHtml } from '../../src/views/adminUsersHtml.js';
import { runNfr11Benchmark } from '../../scripts/benchmark_nfr11.js';

describe('HR-01: Product Hardening, 360px UI Audit & NFR-11 Benchmark', () => {
  it('TEST-HR01-01 / NFR-11: History & summary p95 latency <= 500 ms for a user with 5,000 transactions', async () => {
    const result = await runNfr11Benchmark(5000, 25);
    expect(result.txCount).toBe(5000);
    expect(result.historyP95Ms).toBeLessThanOrEqual(500);
    expect(result.summaryP95Ms).toBeLessThanOrEqual(500);
  }, 30000);

  it('TEST-HR01-02 / NFR-10: All screens support 360px mobile width and loading, empty, error, and validation states', () => {
    // Responsive 360px & mobile media queries
    expect(overviewHtml).toContain('min-width: 360px');
    expect(overviewHtml).toContain('@media (max-width: 480px)');
    expect(overviewHtml).toContain('overflow-x: auto');

    // Loading, empty, error, and validation states on Overview & Admin
    expect(overviewHtml).toContain('historyLoading');
    expect(overviewHtml).toContain('historyEmpty');
    expect(overviewHtml).toContain('summaryError');
    expect(overviewHtml).toContain('alert-error');
    expect(overviewHtml).toContain('categorySpendingBody');
    expect(adminUsersHtml).toContain('360px');
  });
});
