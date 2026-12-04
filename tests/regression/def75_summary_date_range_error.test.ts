import { describe, it, expect, vi } from 'vitest';
import vm from 'node:vm';
import { overviewHtml } from '../../src/views/overviewHtml.js';

function createElementStub(initialValue = '') {
  return {
    value: initialValue,
    textContent: '',
    innerHTML: '',
    className: '',
    style: { display: 'none' },
    disabled: false,
    addEventListener: vi.fn(),
    querySelectorAll: () => [],
    querySelector: () => null
  };
}

describe('Regression #75 (UAT-DEF-03): Period Summary UI surfaces 400 INVALID_DATE_RANGE (NFR-10)', () => {
  it('renders a #summaryError element in the Period Summary section', () => {
    expect(overviewHtml).toContain('id="summaryError"');
  });

  it('displays error message when API returns 400 INVALID_DATE_RANGE instead of silently ignoring', async () => {
    const scriptMatch = overviewHtml.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();

    const elements: Record<string, ReturnType<typeof createElementStub>> = {
      summaryFromDate: createElementStub('2026-12-10'),
      summaryToDate: createElementStub('2026-12-01'),
      summaryError: createElementStub(),
      summaryIncome: createElementStub(),
      summaryExpense: createElementStub(),
      summaryNet: createElementStub()
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: {
          code: 'INVALID_DATE_RANGE',
          message: 'fromDate cannot be after toDate'
        }
      })
    });

    const context: Record<string, unknown> = {
      document: {
        getElementById: (id: string) => elements[id] ?? createElementStub(),
        addEventListener: vi.fn(),
        createElement: () => createElementStub()
      },
      window: { location: { href: '/overview' } },
      fetch: fetchMock,
      URLSearchParams,
      console
    };

    vm.runInNewContext(scriptMatch![1], context);

    const applyFilter = context.applySummaryDateFilter as () => Promise<void> | void;
    await applyFilter();
    await new Promise((r) => setTimeout(r, 0));

    expect(elements.summaryError.style.display).not.toBe('none');
    expect(elements.summaryError.textContent).toContain('fromDate cannot be after toDate');
  });
});
