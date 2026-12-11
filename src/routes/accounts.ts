import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../db/client.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  deriveBalances,
  AccountState,
  RecordedTransaction,
  AccountType,
  TransactionKind
} from '../domain/ledger/index.js';
import { formatSatang } from '../utils/currency.js';

export const accountsRouter = Router();

// Financial endpoints require role USER (BR-16, FR-04)
accountsRouter.use(requireAuth, requireRole('USER'));

const ALLOWED_SUBTYPES: Record<string, readonly string[]> = {
  CASH: ['WALLET', 'BANK'],
  LOAN_TAKEN: ['CREDIT_CARD', 'OTHER_LOAN'],
  LOAN_GIVEN: ['NONE'],
  INCOME: ['NONE'],
  EXPENSE: ['NONE']
};

function validateAccountName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 80) return null;
  return trimmed;
}

function resolveTypeAndSubtype(
  rawType: unknown,
  rawSubtype: unknown
): { type: string; subtype: string } | null {
  if (typeof rawType !== 'string' || !(rawType in ALLOWED_SUBTYPES)) {
    return null;
  }
  const allowed = ALLOWED_SUBTYPES[rawType];
  const subtype =
    rawSubtype === undefined && allowed.includes('NONE')
      ? 'NONE'
      : typeof rawSubtype === 'string'
        ? rawSubtype
        : '';
  if (!allowed.includes(subtype)) {
    return null;
  }
  return { type: rawType, subtype };
}

async function hasDuplicateAccountName(
  userId: string,
  name: string,
  excludeId?: string
): Promise<boolean> {
  const lower = name.toLowerCase();
  const existing = await prisma.account.findMany({
    where: { userId },
    select: { id: true, name: true }
  });
  return existing.some((a) => a.id !== excludeId && a.name.toLowerCase() === lower);
}

/**
 * GET /api/accounts
 * Retrieves accounts owned by the authenticated user with derived balances.
 * Supports ?includeArchived=true to include archived accounts (F-08).
 * Implements FR-07, FR-08, BR-06, BR-10, BR-13, BR-15, AC-F03-01..04.
 */
accountsRouter.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const includeArchived = req.query.includeArchived === 'true';

    // 1. Fetch user's accounts (BR-10: own accounts only)
    const accounts = await prisma.account.findMany({
      where: {
        userId,
        ...(includeArchived ? {} : { isActive: true })
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // 2. Fetch all user transactions with lines to derive balances
    const transactions = await prisma.transaction.findMany({
      where: {
        userId
      },
      include: {
        mainAccount: true,
        allocations: {
          include: {
            targetAccount: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // 3. Map to domain structures for deriveBalances
    const accountStates: AccountState[] = accounts.map((a) => ({
      id: a.id,
      type: a.type as AccountType
    }));

    const recordedTransactions: RecordedTransaction[] = transactions.map((t) => ({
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

    // 4. Derive balances using pure domain engine (BR-06, D-07, D-09)
    const derivedBalances = deriveBalances(accountStates, recordedTransactions);

    const openingBalanceByAccount = new Map(
      transactions
        .filter((t) => !t.voidedAt && t.kind === 'OPENING_BALANCE')
        .map((t) => [t.mainAccountId, t])
    );

    let totalCashMinor = 0;
    let totalDebtMinor = 0;
    let totalReceivableMinor = 0;

    const formattedAccounts = accounts.map((acc) => {
      const balanceMinor = derivedBalances.get(acc.id) ?? 0;
      const openingTx = openingBalanceByAccount.get(acc.id);
      const hasOpeningBalance = Boolean(openingTx);

      if (acc.type === 'CASH') {
        totalCashMinor += balanceMinor;
      } else if (acc.type === 'LOAN_TAKEN') {
        totalDebtMinor += balanceMinor;
      } else if (acc.type === 'LOAN_GIVEN') {
        totalReceivableMinor += balanceMinor;
      }

      return {
        id: acc.id,
        name: acc.name,
        type: acc.type,
        subtype: acc.subtype,
        isActive: acc.isActive,
        balanceMinor,
        balanceFormatted: formatSatang(balanceMinor),
        hasOpeningBalance,
        openingBalanceTxId: openingTx?.id ?? null,
        openingBalanceMinor: openingTx?.totalMinor ?? null,
        openingBalanceDate: openingTx?.transactionDate ?? null,
        openingBalanceDescription: openingTx?.description ?? ''
      };
    });

    res.json({
      accounts: formattedAccounts,
      summary: {
        totalCashMinor,
        totalCashFormatted: formatSatang(totalCashMinor),
        totalDebtMinor,
        totalDebtFormatted: formatSatang(totalDebtMinor),
        totalReceivableMinor,
        totalReceivableFormatted: formatSatang(totalReceivableMinor)
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/accounts
 * Creates a new financial account for the authenticated user (F-08, FR-09, BR-14).
 */
accountsRouter.post('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const name = validateAccountName(req.body?.name);
    const pair = resolveTypeAndSubtype(req.body?.type, req.body?.subtype);

    if (!name || !pair) {
      res.status(400).json({
        error: {
          code: 'INVALID_INPUT',
          message: 'Valid account name (1-80 chars) and compatible type/subtype are required'
        }
      });
      return;
    }

    if (await hasDuplicateAccountName(userId, name)) {
      res.status(409).json({
        error: {
          code: 'DUPLICATE_ACCOUNT_NAME',
          message: 'An account with this name already exists'
        }
      });
      return;
    }

    const created = await prisma.account.create({
      data: {
        userId,
        type: pair.type as any,
        subtype: pair.subtype as any,
        name,
        isActive: true
      }
    });

    res.status(201).json({
      account: {
        id: created.id,
        type: created.type,
        subtype: created.subtype,
        name: created.name,
        isActive: created.isActive,
        balanceMinor: 0,
        balanceFormatted: formatSatang(0),
        hasOpeningBalance: false
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/accounts/:id
 * Renames or archives an existing own account (F-08, FR-10, BR-10, BR-11, BR-13, BR-14).
 */
accountsRouter.patch('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const id = String(req.params.id);

    const existing = await prisma.account.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      res.status(404).json({
        error: {
          code: 'ACCOUNT_NOT_FOUND',
          message: 'Account not found'
        }
      });
      return;
    }

    const { type, subtype, name: rawName, isActive } = req.body ?? {};
    if (
      (type !== undefined && type !== existing.type) ||
      (subtype !== undefined && subtype !== existing.subtype)
    ) {
      res.status(422).json({
        error: {
          code: 'ACCOUNT_TYPE_IMMUTABLE',
          message: 'Account type and subtype cannot be changed after creation'
        }
      });
      return;
    }

    const updateData: { name?: string; isActive?: boolean } = {};

    if (rawName !== undefined) {
      const validName = validateAccountName(rawName);
      if (!validName) {
        res.status(400).json({
          error: {
            code: 'INVALID_INPUT',
            message: 'Account name must be between 1 and 80 characters'
          }
        });
        return;
      }
      if (await hasDuplicateAccountName(userId, validName, existing.id)) {
        res.status(409).json({
          error: {
            code: 'DUPLICATE_ACCOUNT_NAME',
            message: 'An account with this name already exists'
          }
        });
        return;
      }
      updateData.name = validName;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== 'boolean') {
        res.status(400).json({
          error: {
            code: 'INVALID_INPUT',
            message: 'isActive must be a boolean'
          }
        });
        return;
      }
      updateData.isActive = isActive;
    }

    if (updateData.name === undefined && updateData.isActive === undefined) {
      res.status(400).json({
        error: {
          code: 'INVALID_INPUT',
          message: 'Provide name or isActive to update'
        }
      });
      return;
    }

    const updated = await prisma.account.update({
      where: { id: existing.id },
      data: updateData
    });

    res.json({
      account: {
        id: updated.id,
        type: updated.type,
        subtype: updated.subtype,
        name: updated.name,
        isActive: updated.isActive
      }
    });
  } catch (error) {
    next(error);
  }
});
