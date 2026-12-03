import { z } from 'zod';

const monthRegex = /^\d{4}-\d{2}$/;

export const listBudgetsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({ month: z.string().regex(monthRegex) }),
});

export const createBudgetSchema = z.object({
  body: z.object({
    scope: z.enum(['overall', 'category']),
    categoryId: z.string().min(1).optional(),
    month: z.string().regex(monthRegex),
    limitMinor: z.coerce.number().int().positive(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateBudgetSchema = z.object({
  body: z.object({ limitMinor: z.coerce.number().int().positive() }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const budgetIdParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
