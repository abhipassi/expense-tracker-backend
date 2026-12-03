import { z } from 'zod';

export const createRecurringSchema = z.object({
  body: z.object({
    type: z.enum(['expense', 'income']),
    amountMinor: z.coerce.number().int().positive(),
    accountId: z.string().min(1),
    categoryId: z.string().min(1),
    itemId: z.string().min(1).optional(),
    notes: z.string().trim().max(280).optional(),
    frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateRecurringSchema = z.object({
  body: z.object({
    amountMinor: z.coerce.number().int().positive().optional(),
    notes: z.string().trim().max(280).optional(),
    endDate: z.coerce.date().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const recurringIdParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
