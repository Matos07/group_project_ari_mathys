import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../db/client.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  calculateIncomeExpenseSummary,
  calculateCategorySpendingSummary,
  RecordedTransaction,
  TransactionKind,
  AccountType
} from '../domain/ledger/index.js';
import { formatSatang } from '../utils/currency.js';
import { isValidCalendarDate } from '../utils/dateValidation.js';

export const summaryRouter = Router();

// Financial endpoints require role USER (BR-16, FR-04)
summaryRouter.use(requireAuth, requireRole('USER'));

function parseDateRange(
  fromRaw: unknown,
  toRaw: unknown,
  fromField = 'fromDate',
  toField = 'toDate'
): { ok: true; fromStr?: string; toStr?: string } | { ok: false; code: string; message: string } {
  let fromStr: string | undefined;
  let toStr: string | undefined;

  if (fromRaw !== undefined && fromRaw !== null && String(fromRaw).trim() !== '') {
    fromStr = String(fromRaw).trim();
    if (!isValidCalendarDate(fromStr)) {
      return { ok: false, code: 'INVALID_DATE', message: `${fromField} must be a valid date in YYYY-MM-DD format` };
    }
  }

  if (toRaw !== undefined && toRaw !== null && String(toRaw).trim() !== '') {
    toStr = String(toRaw).trim();
    if (!isValidCalendarDate(toStr)) {
      return { ok: false, code: 'INVALID_DATE', message: `${toField} must be a valid date in YYYY-MM-DD format` };
    }
  }

  if (fromStr && toStr && fromStr > toStr) {
    return { ok: false, code: 'INVALID_DATE_RANGE', message: `${fromField} cannot be after ${toField}` };
  }

  return { ok: true, fromStr, toStr };
}

async function fetchUserRecordedTransactions(userId: string): Promise<RecordedTransaction[]> {
  const transactions = await prisma.transaction.findMany({
    where: { userId },
    include: {
      mainAccount: true,
      allocations: { include: { targetAccount: true } }
    },
    orderBy: { createdAt: 'asc' }
  });

  return transactions.map((t) => ({
    id: t.id,
    kind: t.kind as TransactionKind,
    mainAccountId: t.mainAccountId,
    mainAccountType: t.mainAccount.type as 'CASH' | 'LOAN_TAKEN' | 'LOAN_GIVEN',
    totalMinor: t.totalMinor,
    transactionDate: t.transactionDate,
    description: t.description,
    voidedAt: t.voidedAt,
    allocations: t.allocations.map((line) => ({
      id: line.id,
      targetAccountId: line.targetAccountId,
      targetAccountType: line.targetAccount.type as AccountType,
      targetAccount: {
        type: line.targetAccount.type as AccountType,
        name: line.targetAccount.name
      },
      amountMinor: line.amountMinor,
      memo: line.memo
    }))
  }));
}

/**
 * GET /api/summary/income-expense
 * Returns income, expense, and net summary for the user within an optional date range.
 * Implements FR-22, BR-05, BR-10, AC-F04-05, AC-F07-03..05.
 */
summaryRouter.get(
  '/income-expense',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { fromDate, toDate } = req.query;

      const parsed = parseDateRange(fromDate, toDate, 'fromDate', 'toDate');
      if (!parsed.ok) {
        res.status(400).json({ error: { code: parsed.code, message: parsed.message } });
        return;
      }

      const recordedTransactions = await fetchUserRecordedTransactions(userId);

      const summary = calculateIncomeExpenseSummary(
        recordedTransactions,
        parsed.fromStr,
        parsed.toStr
      );

      res.status(200).json({
        incomeMinor: summary.incomeMinor,
        incomeFormatted: formatSatang(summary.incomeMinor),
        expenseMinor: summary.expenseMinor,
        expenseFormatted: formatSatang(summary.expenseMinor),
        netMinor: summary.netMinor,
        netFormatted: formatSatang(summary.netMinor)
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/summary/categories
 * Returns spending per EXPENSE category for a date range, sorted descending.
 * Implements F-16, FR-24, BR-05, BR-10, AC-F16-01..03.
 */
summaryRouter.get(
  '/categories',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const fromRaw = req.query.from ?? req.query.fromDate;
      const toRaw = req.query.to ?? req.query.toDate;

      const parsed = parseDateRange(fromRaw, toRaw, 'from', 'to');
      if (!parsed.ok) {
        res.status(400).json({ error: { code: parsed.code, message: parsed.message } });
        return;
      }

      const recordedTransactions = await fetchUserRecordedTransactions(userId);
      const { totalExpenseMinor, categories } = calculateCategorySpendingSummary(
        recordedTransactions,
        parsed.fromStr,
        parsed.toStr
      );

      res.status(200).json({
        from: parsed.fromStr ?? null,
        to: parsed.toStr ?? null,
        totalExpenseMinor,
        totalExpenseFormatted: formatSatang(totalExpenseMinor),
        categories: categories.map((c) => ({
          accountId: c.accountId,
          name: c.name,
          amountMinor: c.amountMinor,
          formatted: formatSatang(c.amountMinor)
        }))
      });
    } catch (error) {
      next(error);
    }
  }
);

