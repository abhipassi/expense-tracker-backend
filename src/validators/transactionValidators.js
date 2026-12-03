import { z } from 'zod';

export const createTransactionSchema = z.object({
  body: z
    .object({
      type: z.enum(['expense', 'income', 'transfer']),
      amountMinor: z.coerce.number().int().positive(),
      accountId: z.string().min(1),
      toAccountId: z.string().min(1).optional(),
      categoryId: z.string().min(1).optional(),
      itemId: z.string().min(1).optional(),
      notes: z.string().trim().max(280).optional(),
      occurredAt: z.coerce.date().optional(),
      idempotencyKey: z.string().min(1).max(100).optional(),
    })
    .superRefine((data, ctx) => {
      if (data.type === 'transfer' && !data.toAccountId) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'toAccountId is required for transfers', path: ['toAccountId'] });
        return z.NEVER;
      }
      if (data.type !== 'transfer' && !data.categoryId) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'categoryId is required', path: ['categoryId'] });
        return z.NEVER;
      }
    }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateTransactionSchema = z.object({
  body: z.object({
    amountMinor: z.coerce.number().int().positive().optional(),
    accountId: z.string().min(1).optional(),
    toAccountId: z.string().min(1).optional(),
    categoryId: z.string().min(1).optional(),
    itemId: z.string().min(1).optional(),
    notes: z.string().trim().max(280).optional(),
    occurredAt: z.coerce.date().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const transactionIdParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const listTransactionsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z.enum(['occurredAt', 'amountMinor']).default('occurredAt'),
    sortDir: z.enum(['asc', 'desc']).default('desc'),
    type: z.enum(['expense', 'income', 'transfer']).optional(),
    categoryId: z.string().optional(),
    itemId: z.string().optional(),
    accountId: z.string().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    search: z.string().trim().max(100).optional(),
  }),
});
