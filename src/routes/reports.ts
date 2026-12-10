import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../db/client.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  calculateIncomeExpenseSummary,
  deriveBalances,
  AccountState,
  AccountType,
  RecordedTransaction,
  TransactionKind
} from '../domain/ledger/index.js';
import { formatSatang } from '../utils/currency.js';

export const reportsRouter = Router();

// Financial endpoints require role USER (BR-16, NFR-01)
reportsRouter.use(requireAuth, requireRole('USER'));

function mapTransactionsForLedger(
  transactions: Array<{
    id: string;
    kind: string;
    mainAccountId: string;
    mainAccount: { type: string };
    totalMinor: number;
    transactionDate: string;
    description: string;
    voidedAt: Date | null;
    allocations: Array<{
      id: string;
      targetAccountId: string;
      targetAccount: { type: string };
      amountMinor: number;
      memo: string;
    }>;
  }>
): RecordedTransaction[] {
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
      amountMinor: line.amountMinor,
      memo: line.memo
    }))
  }));
}

/**
 * GET /api/reports/monthly?year=YYYY
 * Returns 12 monthly income, expense, and net buckets for the requested year (F-17, FR-25, BR-05, BR-10).
 */
reportsRouter.get('/monthly', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const rawYear = req.query.year;
    const defaultYear = new Date().getUTCFullYear();
    const yearNum =
      rawYear !== undefined && rawYear !== null && String(rawYear).trim() !== ''
        ? Number(String(rawYear).trim())
        : defaultYear;

    if (!Number.isInteger(yearNum) || yearNum < 1900 || yearNum > 2100) {
      res.status(400).json({
        error: {
          code: 'INVALID_INPUT',
          message: 'year must be a 4-digit integer between 1900 and 2100'
        }
      });
      return;
    }

    const yearPrefix = `${yearNum}-`;
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        voidedAt: null,
        transactionDate: { startsWith: yearPrefix }
      },
      include: {
        mainAccount: true,
        allocations: {
          include: { targetAccount: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    const recordedTransactions = mapTransactionsForLedger(transactions);
    const months = [];

    for (let m = 1; m <= 12; m++) {
      const mm = String(m).padStart(2, '0');
      const monthKey = `${yearNum}-${mm}`;
      const summary = calculateIncomeExpenseSummary(
        recordedTransactions,
        `${monthKey}-01`,
        `${monthKey}-31`
      );
      months.push({
        month: monthKey,
        incomeMinor: summary.incomeMinor,
        incomeFormatted: formatSatang(summary.incomeMinor),
        expenseMinor: summary.expenseMinor,
        expenseFormatted: formatSatang(summary.expenseMinor),
        netMinor: summary.netMinor,
        netFormatted: formatSatang(summary.netMinor)
      });
    }

    res.status(200).json({
      year: yearNum,
      months
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/reports/loans
 * Returns outstanding LOAN_TAKEN (debt) and LOAN_GIVEN (owed) balances and totals (F-17, FR-25, BR-06, BR-10).
 */
reportsRouter.get('/loans', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;

    const [accounts, transactions] = await Promise.all([
      prisma.account.findMany({
        where: { userId },
        orderBy: { name: 'asc' }
      }),
      prisma.transaction.findMany({
        where: { userId, voidedAt: null },
        include: {
          mainAccount: true,
          allocations: {
            include: { targetAccount: true }
          }
        },
        orderBy: { createdAt: 'asc' }
      })
    ]);

    const accountStates: AccountState[] = accounts.map((a) => ({
      id: a.id,
      type: a.type as AccountType
    }));
    const balances = deriveBalances(accountStates, mapTransactionsForLedger(transactions));

    const loansTaken = accounts
      .filter((a) => a.type === 'LOAN_TAKEN')
      .map((a) => {
        const balanceMinor = balances.get(a.id) ?? 0;
        return {
          id: a.id,
          name: a.name,
          subtype: a.subtype,
          isActive: a.isActive,
          balanceMinor,
          balanceFormatted: formatSatang(balanceMinor)
        };
      });

    const loansGiven = accounts
      .filter((a) => a.type === 'LOAN_GIVEN')
      .map((a) => {
        const balanceMinor = balances.get(a.id) ?? 0;
        return {
          id: a.id,
          name: a.name,
          subtype: a.subtype,
          isActive: a.isActive,
          balanceMinor,
          balanceFormatted: formatSatang(balanceMinor)
        };
      });

    const totalDebtMinor = loansTaken.reduce((sum, a) => sum + a.balanceMinor, 0);
    const totalOwedMinor = loansGiven.reduce((sum, a) => sum + a.balanceMinor, 0);

    res.status(200).json({
      loansTaken,
      loansGiven,
      totalDebtMinor,
      totalDebtFormatted: formatSatang(totalDebtMinor),
      totalOwedMinor,
      totalOwedFormatted: formatSatang(totalOwedMinor)
    });
  } catch (error) {
    next(error);
  }
});
