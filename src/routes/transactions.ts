import { Router, Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../db/client.js';
import { config } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  MAX_TRANSACTION_AMOUNT_MINOR,
  validateTransaction,
  deriveBalances,
  AccountType,
  AccountState,
  RecordedTransaction,
  TransactionKind
} from '../domain/ledger/index.js';
import { formatSatang } from '../utils/currency.js';
import { isValidCalendarDate } from '../utils/dateValidation.js';

export const transactionsRouter = Router();

/**
 * Validates that allocations is a non-empty array of non-null objects
 * containing a non-empty string targetAccountId (D-15).
 */
function hasValidAllocationEntries(
  allocations: unknown
): allocations is Array<{ targetAccountId: string; amountMinor?: unknown; memo?: unknown }> {
  if (!Array.isArray(allocations) || allocations.length === 0) {
    return false;
  }
  return allocations.every(
    (entry) =>
      entry !== null &&
      typeof entry === 'object' &&
      !Array.isArray(entry) &&
      typeof (entry as Record<string, unknown>).targetAccountId === 'string' &&
      ((entry as Record<string, unknown>).targetAccountId as string).trim() !== ''
  );
}

/**
 * Locks involved accounts with PostgreSQL FOR UPDATE inside a Prisma transaction,
 * derives current balances, validates against ledger rules, and creates the transaction atomically.
 * Implements NFR-03 and NFR-13 (prevents concurrent overdrafts).
 */
async function executeAtomicTransaction(params: {
  userId: string;
  kind: 'RECEIPT' | 'PAYMENT';
  mainAccountId: string;
  mainAccountType: 'CASH' | 'LOAN_TAKEN' | 'LOAN_GIVEN';
  totalMinor: number;
  dateStr: string;
  description: string;
  allocations: Array<{ targetAccountId: string; amountMinor: number; memo?: unknown }>;
  targetAccountMap: Map<string, { type: string }>;
}) {
  const {
    userId,
    kind,
    mainAccountId,
    mainAccountType,
    totalMinor,
    dateStr,
    description,
    allocations,
    targetAccountMap
  } = params;

  const lockedIds = Array.from(
    new Set([mainAccountId, ...allocations.map((a) => a.targetAccountId)])
  ).sort();

  return prisma.$transaction(async (tx) => {
    if (config.databaseUrl.startsWith('postgres')) {
      // Acquire deterministic row-level locks on all involved accounts (NFR-13)
      await tx.$queryRaw`SELECT id FROM "Account" WHERE id IN (${Prisma.join(lockedIds)}) ORDER BY id FOR UPDATE`;
    } else {
      // On SQLite (local dev/tests), acquire an immediate write lock on the involved accounts
      await tx.account.updateMany({
        where: { id: { in: lockedIds } },
        data: { updatedAt: new Date() }
      });
    }

    const userAccounts = await tx.account.findMany({ where: { userId } });
    const existingTransactions = await tx.transaction.findMany({
      where: { userId },
      include: { allocations: { include: { targetAccount: true } }, mainAccount: true },
      orderBy: { createdAt: 'asc' }
    });

    const accountStates: AccountState[] = userAccounts.map((a) => ({
      id: a.id,
      type: a.type as AccountType
    }));

    const recordedTxs: RecordedTransaction[] = existingTransactions.map((t) => ({
      id: t.id,
      kind: t.kind as TransactionKind,
      mainAccountId: t.mainAccountId,
      mainAccountType: t.mainAccount.type as 'CASH' | 'LOAN_TAKEN' | 'LOAN_GIVEN',
      totalMinor: t.totalMinor,
      transactionDate: t.transactionDate,
      description: t.description,
      voidedAt: t.voidedAt,
      allocations: t.allocations.map((line) => ({
        targetAccountId: line.targetAccountId,
        targetAccountType: line.targetAccount.type as AccountType,
        amountMinor: line.amountMinor,
        memo: line.memo
      }))
    }));

    const currentBalances = deriveBalances(accountStates, recordedTxs);

    const validationResult = validateTransaction({
      kind,
      mainAccountId,
      mainAccountType,
      totalMinor,
      allocations: allocations.map((a) => ({
        targetAccountId: a.targetAccountId,
        targetAccountType: targetAccountMap.get(a.targetAccountId)!.type as AccountType,
        amountMinor: a.amountMinor,
        memo: a.memo !== undefined && a.memo !== null ? String(a.memo) : undefined
      })),
      currentAccountBalances: currentBalances
    });

    if (!validationResult.valid) {
      throw new AppError(422, validationResult.errorCode!, validationResult.errorMessage!);
    }

    return tx.transaction.create({
      data: {
        userId,
        kind,
        mainAccountId,
        totalMinor,
        transactionDate: dateStr,
        description,
        allocations: {
          create: allocations.map((a) => ({
            targetAccountId: a.targetAccountId,
            amountMinor: a.amountMinor,
            memo: a.memo !== undefined && a.memo !== null ? String(a.memo).trim() : ''
          }))
        }
      },
      include: {
        allocations: true
      }
    });
  });
}

// Financial endpoints require role USER (BR-16, FR-04)
transactionsRouter.use(requireAuth, requireRole('USER'));

/**
 * POST /api/transactions/opening-balance
 * Records an initial balance on a Cash, Loan Taken, or Loan Given account.
 * Implements F-04, FR-11, BR-02, BR-12, D-08, D-14, AC-F04-01..05.
 */
transactionsRouter.post(
  '/opening-balance',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { accountId, amountMinor, date, description } = req.body ?? {};

      // 1. Input presence & type validation (BR-02, AC-F04-04)
      if (!accountId || typeof accountId !== 'string') {
        res.status(400).json({
          error: {
            code: 'INVALID_INPUT',
            message: 'accountId is required'
          }
        });
        return;
      }

      if (
        amountMinor === undefined ||
        typeof amountMinor !== 'number' ||
        !Number.isInteger(amountMinor) ||
        amountMinor <= 0
      ) {
        res.status(400).json({
          error: {
            code: 'INVALID_AMOUNT',
            message: 'amountMinor must be a positive integer in minor units (satang)'
          }
        });
        return;
      }

      if (amountMinor > MAX_TRANSACTION_AMOUNT_MINOR) {
        res.status(400).json({
          error: {
            code: 'AMOUNT_EXCEEDS_MAX',
            message: `amountMinor cannot exceed ${MAX_TRANSACTION_AMOUNT_MINOR} minor units (10,000,000.00 THB)`
          }
        });
        return;
      }

      // Date validation
      let transactionDate: string;
      if (date !== undefined && date !== null && String(date).trim() !== '') {
        const dateStr = String(date).trim();
        if (!isValidCalendarDate(dateStr)) {
          res.status(400).json({
            error: {
              code: 'INVALID_DATE',
              message: 'date must be a valid date in YYYY-MM-DD format'
            }
          });
          return;
        }
        // Future date check (BR-09)
        const today = new Date().toISOString().slice(0, 10);
        if (dateStr > today) {
          res.status(422).json({
            error: {
              code: 'FUTURE_DATE_DISALLOWED',
              message: 'Transaction date cannot be in the future'
            }
          });
          return;
        }
        transactionDate = dateStr;
      } else {
        transactionDate = new Date().toISOString().slice(0, 10);
      }

      // 2. Account existence and privacy isolation (BR-10, D-15)
      const account = await prisma.account.findUnique({
        where: { id: accountId }
      });

      if (!account || account.userId !== userId) {
        res.status(404).json({
          error: {
            code: 'ACCOUNT_NOT_FOUND',
            message: 'Account not found'
          }
        });
        return;
      }

      if (!account.isActive) {
        res.status(422).json({
          error: {
            code: 'ACCOUNT_ARCHIVED',
            message: 'Archived account cannot be used in new transactions'
          }
        });
        return;
      }

      // 3. Target account type validation (BR-12, AC-F04-02)
      // Opening balances can only apply to CASH, LOAN_TAKEN, or LOAN_GIVEN
      const allowedTypes = ['CASH', 'LOAN_TAKEN', 'LOAN_GIVEN'];
      if (!allowedTypes.includes(account.type)) {
        res.status(422).json({
          error: {
            code: 'INVALID_ACCOUNT_TYPE_FOR_OPENING_BALANCE',
            message: 'Opening balance can only apply to Cash, Loan Taken, or Loan Given accounts'
          }
        });
        return;
      }

      // 4. In Sprint 1, at most one opening balance is allowed per account (BR-12, AC-F04-03)
      const existingOpeningBalance = await prisma.transaction.findFirst({
        where: {
          userId,
          mainAccountId: account.id,
          kind: 'OPENING_BALANCE',
          voidedAt: null
        }
      });

      if (existingOpeningBalance) {
        res.status(422).json({
          error: {
            code: 'OPENING_BALANCE_EXISTS',
            message: 'An opening balance has already been recorded for this account'
          }
        });
        return;
      }

      // 5. Create transaction row (no allocation lines per D-08, D-14)
      const transaction = await prisma.transaction.create({
        data: {
          userId,
          kind: 'OPENING_BALANCE',
          mainAccountId: account.id,
          totalMinor: amountMinor,
          transactionDate,
          description: description !== undefined && description !== null ? String(description).trim() : ''
        }
      });

      // 6. Return 201 Created
      res.status(201).json({
        transaction: {
          id: transaction.id,
          kind: transaction.kind,
          mainAccountId: transaction.mainAccountId,
          totalMinor: transaction.totalMinor,
          transactionDate: transaction.transactionDate,
          description: transaction.description
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/transactions/receipt
 * Records a money receipt (income) transaction with allocation lines.
 * Implements F-05, FR-13, BR-01, BR-02, BR-03, BR-04, BR-09, BR-11, NFR-03.
 */
transactionsRouter.post(
  '/receipt',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { mainAccountId, totalMinor, transactionDate, description, allocations } = req.body ?? {};

      // 1. Input presence validation
      if (!mainAccountId || typeof mainAccountId !== 'string') {
        res.status(400).json({
          error: { code: 'INVALID_INPUT', message: 'mainAccountId is required' }
        });
        return;
      }

      if (
        totalMinor === undefined ||
        typeof totalMinor !== 'number' ||
        !Number.isInteger(totalMinor) ||
        totalMinor <= 0
      ) {
        res.status(400).json({
          error: { code: 'INVALID_AMOUNT', message: 'totalMinor must be a positive integer in minor units (satang)' }
        });
        return;
      }

      if (totalMinor > MAX_TRANSACTION_AMOUNT_MINOR) {
        res.status(400).json({
          error: {
            code: 'AMOUNT_EXCEEDS_MAX',
            message: `totalMinor cannot exceed ${MAX_TRANSACTION_AMOUNT_MINOR} minor units (10,000,000.00 THB)`
          }
        });
        return;
      }

      if (!hasValidAllocationEntries(allocations)) {
        res.status(400).json({
          error: {
            code: 'INVALID_INPUT',
            message: 'allocations must be a non-empty array of objects with a valid targetAccountId'
          }
        });
        return;
      }

      // 2. Date validation — must be YYYY-MM-DD and not in the future (BR-09)
      if (!transactionDate || typeof transactionDate !== 'string') {
        res.status(400).json({
          error: { code: 'INVALID_INPUT', message: 'transactionDate is required in YYYY-MM-DD format' }
        });
        return;
      }

      const dateStr = String(transactionDate).trim();
      if (!isValidCalendarDate(dateStr)) {
        res.status(400).json({
          error: { code: 'INVALID_DATE', message: 'transactionDate must be a valid date in YYYY-MM-DD format' }
        });
        return;
      }

      // Future date check (BR-09)
      const today = new Date().toISOString().slice(0, 10);
      if (dateStr > today) {
        res.status(422).json({
          error: {
            code: 'FUTURE_DATE_DISALLOWED',
            message: 'Transaction date cannot be in the future'
          }
        });
        return;
      }

      // 3. Main account existence, ownership, and type validation (BR-03, BR-10, BR-11)
      const mainAccount = await prisma.account.findUnique({
        where: { id: mainAccountId }
      });

      if (!mainAccount || mainAccount.userId !== userId) {
        res.status(404).json({
          error: { code: 'ACCOUNT_NOT_FOUND', message: 'Main account not found' }
        });
        return;
      }

      if (!mainAccount.isActive) {
        res.status(422).json({
          error: { code: 'ACCOUNT_ARCHIVED', message: 'Archived account cannot be used in new transactions' }
        });
        return;
      }

      // Main account must be CASH for RECEIPT (BR-03)
      if (mainAccount.type !== 'CASH') {
        res.status(422).json({
          error: {
            code: 'INVALID_MAIN_ACCOUNT_TYPE',
            message: 'Receive money transactions require a Cash account as the main account'
          }
        });
        return;
      }

      // 4. Validate each allocation line's target account (BR-03, BR-04, BR-11)
      const targetAccountIds = allocations.map((a: any) => a.targetAccountId);
      const targetAccounts = await prisma.account.findMany({
        where: { id: { in: targetAccountIds } }
      });

      const targetAccountMap = new Map(targetAccounts.map((a) => [a.id, a]));

      for (const line of allocations) {
        const target = targetAccountMap.get(line.targetAccountId);

        // Target must exist and belong to the same user (BR-10, BR-11)
        if (!target || target.userId !== userId) {
          res.status(404).json({
            error: { code: 'ACCOUNT_NOT_FOUND', message: 'Target account not found' }
          });
          return;
        }

        if (!target.isActive) {
          res.status(422).json({
            error: { code: 'ACCOUNT_ARCHIVED', message: 'Archived account cannot be used in new transactions' }
          });
          return;
        }
      }

      // 5 & 6. Lock accounts, validate via ledger engine, and create atomically (NFR-03, NFR-13)
      const transaction = await executeAtomicTransaction({
        userId,
        kind: 'RECEIPT',
        mainAccountId,
        mainAccountType: mainAccount.type as 'CASH' | 'LOAN_TAKEN' | 'LOAN_GIVEN',
        totalMinor,
        dateStr,
        description: description !== undefined && description !== null ? String(description).trim() : '',
        allocations: allocations as Array<{ targetAccountId: string; amountMinor: number; memo?: unknown }>,
        targetAccountMap
      });

      // 7. Return 201 Created with response shape per F-05 contract
      res.status(201).json({
        transaction: {
          id: transaction.id,
          kind: transaction.kind,
          totalMinor: transaction.totalMinor,
          transactionDate: transaction.transactionDate,
          description: transaction.description,
          allocations: transaction.allocations.map((line) => ({
            id: line.id,
            targetAccountId: line.targetAccountId,
            amountMinor: line.amountMinor,
            memo: line.memo
          }))
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/transactions/payment
 * Records a payment or charge transaction with allocation lines (expenses or debt repayments).
 * Implements F-06, FR-14, FR-15, BR-01, BR-02, BR-03, BR-04, BR-07, BR-08, BR-09, BR-11, NFR-03.
 */
transactionsRouter.post(
  '/payment',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { mainAccountId, totalMinor, transactionDate, description, allocations } = req.body ?? {};

      // 1. Input presence validation
      if (!mainAccountId || typeof mainAccountId !== 'string') {
        res.status(400).json({
          error: { code: 'INVALID_INPUT', message: 'mainAccountId is required' }
        });
        return;
      }

      if (
        totalMinor === undefined ||
        typeof totalMinor !== 'number' ||
        !Number.isInteger(totalMinor) ||
        totalMinor <= 0
      ) {
        res.status(400).json({
          error: { code: 'INVALID_AMOUNT', message: 'totalMinor must be a positive integer in minor units (satang)' }
        });
        return;
      }

      if (totalMinor > MAX_TRANSACTION_AMOUNT_MINOR) {
        res.status(400).json({
          error: {
            code: 'AMOUNT_EXCEEDS_MAX',
            message: `totalMinor cannot exceed ${MAX_TRANSACTION_AMOUNT_MINOR} minor units (10,000,000.00 THB)`
          }
        });
        return;
      }

      if (!hasValidAllocationEntries(allocations)) {
        res.status(400).json({
          error: {
            code: 'INVALID_INPUT',
            message: 'allocations must be a non-empty array of objects with a valid targetAccountId'
          }
        });
        return;
      }

      // 2. Date validation — must be YYYY-MM-DD and not in the future (BR-09)
      if (!transactionDate || typeof transactionDate !== 'string') {
        res.status(400).json({
          error: { code: 'INVALID_INPUT', message: 'transactionDate is required in YYYY-MM-DD format' }
        });
        return;
      }

      const dateStr = String(transactionDate).trim();
      if (!isValidCalendarDate(dateStr)) {
        res.status(400).json({
          error: { code: 'INVALID_DATE', message: 'transactionDate must be a valid date in YYYY-MM-DD format' }
        });
        return;
      }

      // Future date check (BR-09)
      const today = new Date().toISOString().slice(0, 10);
      if (dateStr > today) {
        res.status(422).json({
          error: {
            code: 'FUTURE_DATE_DISALLOWED',
            message: 'Transaction date cannot be in the future'
          }
        });
        return;
      }

      // 3. Main account existence, ownership, and type validation (BR-03, BR-10, BR-11)
      const mainAccount = await prisma.account.findUnique({
        where: { id: mainAccountId }
      });

      if (!mainAccount || mainAccount.userId !== userId) {
        res.status(404).json({
          error: { code: 'ACCOUNT_NOT_FOUND', message: 'Main account not found' }
        });
        return;
      }

      if (!mainAccount.isActive) {
        res.status(422).json({
          error: { code: 'ACCOUNT_ARCHIVED', message: 'Archived account cannot be used in new transactions' }
        });
        return;
      }

      // Main account must be CASH or LOAN_TAKEN for PAYMENT (BR-03)
      const allowedMainTypes = ['CASH', 'LOAN_TAKEN'];
      if (!allowedMainTypes.includes(mainAccount.type)) {
        res.status(422).json({
          error: {
            code: 'INVALID_MAIN_ACCOUNT_TYPE',
            message: 'Payment transactions require a Cash or Loan Taken account as the main account'
          }
        });
        return;
      }

      // 4. Validate each allocation line's target account (BR-03, BR-04, BR-11)
      const targetAccountIds = allocations.map((a: any) => a.targetAccountId);
      const targetAccounts = await prisma.account.findMany({
        where: { id: { in: targetAccountIds } }
      });

      const targetAccountMap = new Map(targetAccounts.map((a) => [a.id, a]));

      for (const line of allocations) {
        const target = targetAccountMap.get(line.targetAccountId);

        // Target must exist and belong to the same user (BR-10, BR-11)
        if (!target || target.userId !== userId) {
          res.status(404).json({
            error: { code: 'ACCOUNT_NOT_FOUND', message: 'Target account not found' }
          });
          return;
        }

        if (!target.isActive) {
          res.status(422).json({
            error: { code: 'ACCOUNT_ARCHIVED', message: 'Archived account cannot be used in new transactions' }
          });
          return;
        }
      }

      // 5 & 6. Lock accounts, validate via ledger engine, and create atomically (NFR-03, NFR-13)
      const transaction = await executeAtomicTransaction({
        userId,
        kind: 'PAYMENT',
        mainAccountId,
        mainAccountType: mainAccount.type as 'CASH' | 'LOAN_TAKEN' | 'LOAN_GIVEN',
        totalMinor,
        dateStr,
        description: description !== undefined && description !== null ? String(description).trim() : '',
        allocations: allocations as Array<{ targetAccountId: string; amountMinor: number; memo?: unknown }>,
        targetAccountMap
      });

      // 7. Return 201 Created with response shape per F-06 contract
      res.status(201).json({
        transaction: {
          id: transaction.id,
          kind: transaction.kind,
          totalMinor: transaction.totalMinor,
          transactionDate: transaction.transactionDate,
          description: transaction.description,
          allocations: transaction.allocations.map((line) => ({
            id: line.id,
            targetAccountId: line.targetAccountId,
            amountMinor: line.amountMinor,
            memo: line.memo
          }))
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/transactions
 * Returns paginated transaction history sorted newest first.
 * Implements FR-21, BR-10, D-16, AC-F07-01, AC-F07-02, AC-F07-06, TEST-F07-01, TEST-F07-06.
 */
transactionsRouter.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const pageQuery = req.query.page;
    const pageSizeQuery = req.query.pageSize;

    const pageNum = parseInt(String(pageQuery ?? '1'), 10);
    const page = Number.isInteger(pageNum) && pageNum > 0 ? pageNum : 1;

    const sizeNum = parseInt(String(pageSizeQuery ?? '20'), 10);
    const pageSize = Number.isInteger(sizeNum) && sizeNum > 0 ? Math.min(100, sizeNum) : 20;

    // F-14 optional filter parameters
    const { fromDate, toDate, accountId, minAmountMinor, maxAmountMinor, q } = req.query;

    let fromStr: string | undefined;
    if (fromDate !== undefined && fromDate !== null && String(fromDate).trim() !== '') {
      fromStr = String(fromDate).trim();
      if (!isValidCalendarDate(fromStr)) {
        res.status(400).json({
          error: { code: 'INVALID_DATE', message: 'fromDate must be a valid date in YYYY-MM-DD format' }
        });
        return;
      }
    }

    let toStr: string | undefined;
    if (toDate !== undefined && toDate !== null && String(toDate).trim() !== '') {
      toStr = String(toDate).trim();
      if (!isValidCalendarDate(toStr)) {
        res.status(400).json({
          error: { code: 'INVALID_DATE', message: 'toDate must be a valid date in YYYY-MM-DD format' }
        });
        return;
      }
    }

    if (fromStr && toStr && fromStr > toStr) {
      res.status(400).json({
        error: { code: 'INVALID_DATE_RANGE', message: 'fromDate cannot be after toDate' }
      });
      return;
    }

    let minMinor: number | undefined;
    if (minAmountMinor !== undefined && minAmountMinor !== null && String(minAmountMinor).trim() !== '') {
      const parsed = Number(String(minAmountMinor).trim());
      if (!Number.isInteger(parsed) || parsed < 0) {
        res.status(400).json({
          error: { code: 'INVALID_INPUT', message: 'minAmountMinor must be a non-negative integer' }
        });
        return;
      }
      minMinor = parsed;
    }

    let maxMinor: number | undefined;
    if (maxAmountMinor !== undefined && maxAmountMinor !== null && String(maxAmountMinor).trim() !== '') {
      const parsed = Number(String(maxAmountMinor).trim());
      if (!Number.isInteger(parsed) || parsed < 0) {
        res.status(400).json({
          error: { code: 'INVALID_INPUT', message: 'maxAmountMinor must be a non-negative integer' }
        });
        return;
      }
      maxMinor = parsed;
    }

    if (minMinor !== undefined && maxMinor !== undefined && minMinor > maxMinor) {
      res.status(400).json({
        error: { code: 'INVALID_INPUT', message: 'minAmountMinor cannot exceed maxAmountMinor' }
      });
      return;
    }

    const accountIdStr =
      accountId !== undefined && accountId !== null && String(accountId).trim() !== ''
        ? String(accountId).trim()
        : undefined;

    const qLower =
      q !== undefined && q !== null && String(q).trim() !== ''
        ? String(q).trim().toLowerCase()
        : undefined;

    const favoritesOnly = req.query.favoritesOnly === 'true';

    const where: Prisma.TransactionWhereInput = { userId };

    if (favoritesOnly) {
      where.isFavorite = true;
    }

    if (fromStr || toStr) {
      where.transactionDate = {
        ...(fromStr ? { gte: fromStr } : {}),
        ...(toStr ? { lte: toStr } : {})
      };
    }

    if (minMinor !== undefined || maxMinor !== undefined) {
      where.totalMinor = {
        ...(minMinor !== undefined ? { gte: minMinor } : {}),
        ...(maxMinor !== undefined ? { lte: maxMinor } : {})
      };
    }

    if (accountIdStr) {
      where.OR = [
        { mainAccountId: accountIdStr },
        { allocations: { some: { targetAccountId: accountIdStr } } }
      ];
    }

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const historyInclude = {
      mainAccount: true,
      replacesTransaction: {
        select: { id: true }
      },
      allocations: {
        include: { targetAccount: true },
        orderBy: { id: 'asc' as const }
      }
    };

    let totalCount: number;
    let transactions;

    if (qLower) {
      const candidates = await prisma.transaction.findMany({
        where,
        include: historyInclude,
        orderBy: { createdAt: 'desc' }
      });
      const matched = candidates.filter(
        (t) =>
          t.description.toLowerCase().includes(qLower) ||
          t.allocations.some((line) => line.memo.toLowerCase().includes(qLower))
      );
      totalCount = matched.length;
      transactions = matched.slice(skip, skip + take);
    } else {
      const [count, rows] = await Promise.all([
        prisma.transaction.count({ where }),
        prisma.transaction.findMany({
          where,
          include: historyInclude,
          orderBy: {
            createdAt: 'desc'
          },
          skip,
          take
        })
      ]);
      totalCount = count;
      transactions = rows;
    }

    const totalPages = Math.ceil(totalCount / pageSize);

    res.status(200).json({
      transactions: transactions.map((t) => ({
        id: t.id,
        kind: t.kind,
        mainAccountId: t.mainAccountId,
        mainAccountName: t.mainAccount.name,
        totalMinor: t.totalMinor,
        totalFormatted: formatSatang(t.totalMinor),
        transactionDate: t.transactionDate,
        description: t.description,
        isFavorite: t.isFavorite,
        createdAt: t.createdAt.toISOString(),
        voidedAt: t.voidedAt ? t.voidedAt.toISOString() : null,
        replacedById: t.replacedById ?? null,
        replacesId: t.replacesTransaction?.id ?? null,
        allocations: t.allocations.map((line) => ({
          id: line.id,
          targetAccountId: line.targetAccountId,
          targetAccountName: line.targetAccount.name,
          targetAccountType: line.targetAccount.type,
          amountMinor: line.amountMinor,
          amountFormatted: formatSatang(line.amountMinor),
          memo: line.memo
        }))
      })),
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/transactions/favorites
 * Lists all favorited transactions for the authenticated user (F-15, FR-27, BR-10, BR-20).
 */
transactionsRouter.get('/favorites', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const transactions = await prisma.transaction.findMany({
      where: { userId, isFavorite: true },
      include: {
        mainAccount: true,
        replacesTransaction: { select: { id: true } },
        allocations: {
          include: { targetAccount: true },
          orderBy: { id: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      transactions: transactions.map((t) => ({
        id: t.id,
        kind: t.kind,
        mainAccountId: t.mainAccountId,
        mainAccountName: t.mainAccount.name,
        totalMinor: t.totalMinor,
        totalFormatted: formatSatang(t.totalMinor),
        transactionDate: t.transactionDate,
        description: t.description,
        isFavorite: t.isFavorite,
        createdAt: t.createdAt.toISOString(),
        voidedAt: t.voidedAt ? t.voidedAt.toISOString() : null,
        replacedById: t.replacedById ?? null,
        replacesId: t.replacesTransaction?.id ?? null,
        allocations: t.allocations.map((line) => ({
          id: line.id,
          targetAccountId: line.targetAccountId,
          targetAccountName: line.targetAccount.name,
          targetAccountType: line.targetAccount.type,
          amountMinor: line.amountMinor,
          amountFormatted: formatSatang(line.amountMinor),
          memo: line.memo
        }))
      }))
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/transactions/:id
 * Retrieves a specific transaction detail including its allocation breakdown.
 * Implements AC-F07-02, TEST-F07-02, BR-10.
 */
transactionsRouter.get('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const transaction = await prisma.transaction.findFirst({
      where: { id, userId },
      include: {
        mainAccount: true,
        replacesTransaction: {
          select: { id: true }
        },
        allocations: {
          include: {
            targetAccount: true
          },
          orderBy: {
            id: 'asc'
          }
        }
      }
    });

    if (!transaction) {
      res.status(404).json({
        error: {
          code: 'TRANSACTION_NOT_FOUND',
          message: 'Transaction not found'
        }
      });
      return;
    }

    res.status(200).json({
      transaction: {
        id: transaction.id,
        kind: transaction.kind,
        mainAccountId: transaction.mainAccountId,
        mainAccountName: transaction.mainAccount.name,
        totalMinor: transaction.totalMinor,
        totalFormatted: formatSatang(transaction.totalMinor),
        transactionDate: transaction.transactionDate,
        description: transaction.description,
        isFavorite: transaction.isFavorite,
        createdAt: transaction.createdAt.toISOString(),
        voidedAt: transaction.voidedAt ? transaction.voidedAt.toISOString() : null,
        replacedById: transaction.replacedById ?? null,
        replacesId: transaction.replacesTransaction?.id ?? null,
        allocations: transaction.allocations.map((line) => ({
          id: line.id,
          targetAccountId: line.targetAccountId,
          targetAccountName: line.targetAccount.name,
          targetAccountType: line.targetAccount.type,
          amountMinor: line.amountMinor,
          amountFormatted: formatSatang(line.amountMinor),
          memo: line.memo
        }))
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/transactions/:id/favorite
 * Marks or unmarks an owned transaction as favorite (F-15, FR-26, BR-10, BR-20).
 */
transactionsRouter.patch('/:id/favorite', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { isFavorite } = req.body ?? {};

    if (typeof isFavorite !== 'boolean') {
      res.status(400).json({
        error: {
          code: 'INVALID_INPUT',
          message: 'isFavorite must be a boolean'
        }
      });
      return;
    }

    const existing = await prisma.transaction.findFirst({
      where: { id, userId }
    });

    if (!existing) {
      res.status(404).json({
        error: {
          code: 'TRANSACTION_NOT_FOUND',
          message: 'Transaction not found'
        }
      });
      return;
    }

    const updated = await prisma.transaction.update({
      where: { id: existing.id },
      data: { isFavorite }
    });

    res.status(200).json({
      transaction: {
        id: updated.id,
        isFavorite: updated.isFavorite
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/transactions/:id/duplicate
 * Returns an unsaved draft payload for duplicating an owned transaction (F-15, FR-28, BR-10, BR-20).
 */
transactionsRouter.get('/:id/duplicate', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const existing = await prisma.transaction.findFirst({
      where: { id, userId },
      include: {
        allocations: {
          orderBy: { id: 'asc' }
        }
      }
    });

    if (!existing) {
      res.status(404).json({
        error: {
          code: 'TRANSACTION_NOT_FOUND',
          message: 'Transaction not found'
        }
      });
      return;
    }

    if (existing.kind === 'OPENING_BALANCE') {
      res.status(422).json({
        error: {
          code: 'INVALID_OPERATION',
          message: 'Opening balance transactions cannot be duplicated'
        }
      });
      return;
    }

    res.status(200).json({
      draft: {
        kind: existing.kind,
        mainAccountId: existing.mainAccountId,
        totalMinor: existing.totalMinor,
        transactionDate: new Date().toISOString().slice(0, 10),
        description: existing.description,
        allocations: existing.allocations.map((line) => ({
          targetAccountId: line.targetAccountId,
          amountMinor: line.amountMinor,
          memo: line.memo
        }))
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/transactions/:id/correct
 * Atomically voids an existing transaction and creates a linked replacement transaction.
 * Implements F-12, FR-20, BR-06, BR-07, BR-08, BR-10, BR-19, NFR-03, NFR-13.
 */
transactionsRouter.post(
  '/:id/correct',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const body = req.body ?? {};

      // 1. Fetch original transaction for ownership & kind check (BR-10)
      const existing = await prisma.transaction.findUnique({
        where: { id },
        include: { allocations: true }
      });

      if (!existing || existing.userId !== userId) {
        res.status(404).json({
          error: { code: 'TRANSACTION_NOT_FOUND', message: 'Transaction not found' }
        });
        return;
      }

      if (existing.voidedAt) {
        res.status(409).json({
          error: { code: 'TRANSACTION_ALREADY_VOIDED', message: 'Transaction has already been voided' }
        });
        return;
      }

      const kind = existing.kind as TransactionKind;
      const mainAccountId: string = body.mainAccountId ?? existing.mainAccountId;
      const totalMinor = kind === 'OPENING_BALANCE' ? (body.amountMinor ?? body.totalMinor) : body.totalMinor;
      const rawDate = kind === 'OPENING_BALANCE' ? (body.date ?? body.transactionDate) : body.transactionDate;
      const description = body.description !== undefined && body.description !== null ? String(body.description).trim() : '';

      if (!mainAccountId || typeof mainAccountId !== 'string') {
        res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'mainAccountId is required' } });
        return;
      }

      if (
        totalMinor === undefined ||
        typeof totalMinor !== 'number' ||
        !Number.isInteger(totalMinor) ||
        totalMinor <= 0
      ) {
        res.status(400).json({
          error: { code: 'INVALID_AMOUNT', message: 'totalMinor must be a positive integer in minor units (satang)' }
        });
        return;
      }

      if (totalMinor > MAX_TRANSACTION_AMOUNT_MINOR) {
        res.status(400).json({
          error: {
            code: 'AMOUNT_EXCEEDS_MAX',
            message: `totalMinor cannot exceed ${MAX_TRANSACTION_AMOUNT_MINOR} minor units (10,000,000.00 THB)`
          }
        });
        return;
      }

      if (!rawDate || typeof rawDate !== 'string') {
        res.status(400).json({
          error: { code: 'INVALID_INPUT', message: 'transactionDate is required in YYYY-MM-DD format' }
        });
        return;
      }

      const dateStr = String(rawDate).trim();
      if (!isValidCalendarDate(dateStr)) {
        res.status(400).json({
          error: { code: 'INVALID_DATE', message: 'transactionDate must be a valid date in YYYY-MM-DD format' }
        });
        return;
      }

      const today = new Date().toISOString().slice(0, 10);
      if (dateStr > today) {
        res.status(422).json({
          error: { code: 'FUTURE_DATE_DISALLOWED', message: 'Transaction date cannot be in the future' }
        });
        return;
      }

      let allocations: Array<{ targetAccountId: string; amountMinor: number; memo?: unknown }> = [];
      if (kind !== 'OPENING_BALANCE') {
        if (!hasValidAllocationEntries(body.allocations)) {
          res.status(400).json({
            error: {
              code: 'INVALID_INPUT',
              message: 'allocations must be a non-empty array of objects with a valid targetAccountId'
            }
          });
          return;
        }
        allocations = body.allocations as Array<{ targetAccountId: string; amountMinor: number; memo?: unknown }>;
      }

      // 2. Verify main and target accounts belong to user and are active (BR-10, BR-11)
      const mainAccount = await prisma.account.findUnique({ where: { id: mainAccountId } });
      if (!mainAccount || mainAccount.userId !== userId) {
        res.status(404).json({ error: { code: 'ACCOUNT_NOT_FOUND', message: 'Main account not found' } });
        return;
      }
      if (!mainAccount.isActive) {
        res.status(422).json({
          error: { code: 'ACCOUNT_ARCHIVED', message: 'Archived account cannot be used in new transactions' }
        });
        return;
      }

      const targetIds = allocations.map((a) => a.targetAccountId);
      const targetAccounts = targetIds.length
        ? await prisma.account.findMany({ where: { id: { in: targetIds } } })
        : [];
      const targetAccountMap = new Map(targetAccounts.map((a) => [a.id, a]));

      for (const line of allocations) {
        const target = targetAccountMap.get(line.targetAccountId);
        if (!target || target.userId !== userId) {
          res.status(404).json({ error: { code: 'ACCOUNT_NOT_FOUND', message: 'Target account not found' } });
          return;
        }
        if (!target.isActive) {
          res.status(422).json({
            error: { code: 'ACCOUNT_ARCHIVED', message: 'Archived account cannot be used in new transactions' }
          });
          return;
        }
      }

      // 3. Atomic lock, balance re-derivation excluding original, validation, void + create (NFR-03, NFR-13)
      const lockedAccountIds = Array.from(
        new Set([existing.mainAccountId, mainAccountId, ...targetIds])
      ).sort();

      const replacement = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM "Transaction" WHERE id = ${id} FOR UPDATE`;
        await tx.$queryRaw`SELECT id FROM "Account" WHERE id IN (${Prisma.join(lockedAccountIds)}) ORDER BY id FOR UPDATE`;

        const freshOrig = await tx.transaction.findUnique({ where: { id } });
        if (!freshOrig || freshOrig.userId !== userId) {
          throw new AppError(404, 'TRANSACTION_NOT_FOUND', 'Transaction not found');
        }
        if (freshOrig.voidedAt) {
          throw new AppError(409, 'TRANSACTION_ALREADY_VOIDED', 'Transaction has already been voided');
        }

        const userAccounts = await tx.account.findMany({ where: { userId } });
        const existingTransactions = await tx.transaction.findMany({
          where: { userId, voidedAt: null, id: { not: id } },
          include: { allocations: { include: { targetAccount: true } }, mainAccount: true },
          orderBy: { createdAt: 'asc' }
        });

        const accountStates: AccountState[] = userAccounts.map((a) => ({
          id: a.id,
          type: a.type as AccountType
        }));

        const recordedTxs: RecordedTransaction[] = existingTransactions.map((t) => ({
          id: t.id,
          kind: t.kind as TransactionKind,
          mainAccountId: t.mainAccountId,
          mainAccountType: t.mainAccount.type as 'CASH' | 'LOAN_TAKEN' | 'LOAN_GIVEN',
          totalMinor: t.totalMinor,
          transactionDate: t.transactionDate,
          description: t.description,
          voidedAt: t.voidedAt,
          allocations: t.allocations.map((line) => ({
            targetAccountId: line.targetAccountId,
            targetAccountType: line.targetAccount.type as AccountType,
            amountMinor: line.amountMinor,
            memo: line.memo
          }))
        }));

        const currentBalances = deriveBalances(accountStates, recordedTxs);

        const validationResult = validateTransaction({
          kind,
          mainAccountId,
          mainAccountType: mainAccount.type as 'CASH' | 'LOAN_TAKEN' | 'LOAN_GIVEN',
          totalMinor,
          allocations: allocations.map((a) => ({
            targetAccountId: a.targetAccountId,
            targetAccountType: targetAccountMap.get(a.targetAccountId)!.type as AccountType,
            amountMinor: a.amountMinor,
            memo: a.memo !== undefined && a.memo !== null ? String(a.memo) : undefined
          })),
          currentAccountBalances: currentBalances
        });

        if (!validationResult.valid) {
          throw new AppError(422, validationResult.errorCode!, validationResult.errorMessage!);
        }

        const created = await tx.transaction.create({
          data: {
            userId,
            kind,
            mainAccountId,
            totalMinor,
            transactionDate: dateStr,
            description,
            allocations: allocations.length
              ? {
                  create: allocations.map((a) => ({
                    targetAccountId: a.targetAccountId,
                    amountMinor: a.amountMinor,
                    memo: a.memo !== undefined && a.memo !== null ? String(a.memo).trim() : ''
                  }))
                }
              : undefined
          },
          include: { allocations: true }
        });

        await tx.transaction.update({
          where: { id },
          data: {
            voidedAt: new Date(),
            replacedById: created.id
          }
        });

        return created;
      });

      res.status(201).json({
        voidedTransactionId: id,
        replacementTransaction: {
          id: replacement.id,
          kind: replacement.kind,
          totalMinor: replacement.totalMinor,
          transactionDate: replacement.transactionDate,
          description: replacement.description,
          replacesId: id,
          allocations: replacement.allocations.map((line) => ({
            id: line.id,
            targetAccountId: line.targetAccountId,
            amountMinor: line.amountMinor,
            memo: line.memo
          }))
        }
      });
    } catch (error) {
      next(error);
    }
  }
);
