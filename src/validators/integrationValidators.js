import { z } from 'zod';

export const createTokenSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(60),
    expiresAt: z.coerce.date().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const tokenIdParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const shortcutItemsParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ categoryId: z.string().min(1) }),
});

export const shortcutTransactionSchema = z.object({
  body: z.object({
    type: z.enum(['expense', 'income']).default('expense'),
    amountMinor: z.coerce.number().int().positive(),
    accountId: z.string().min(1),
    categoryId: z.string().min(1),
    itemId: z.string().min(1).optional(),
    notes: z.string().trim().max(280).optional(),
    idempotencyKey: z.string().min(1).max(100),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});
