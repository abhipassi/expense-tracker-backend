import { z } from 'zod';

export const listCategoriesSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({ type: z.enum(['expense', 'income']).optional() }),
  params: z.object({}).optional(),
});

export const createCategorySchema = z.object({
  body: z.object({
    type: z.enum(['expense', 'income']),
    name: z.string().trim().min(1).max(40),
    icon: z.string().trim().optional(),
    color: z.string().trim().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(40).optional(),
    icon: z.string().trim().optional(),
    color: z.string().trim().optional(),
    order: z.coerce.number().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const categoryIdParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const setVisibilitySchema = z.object({
  body: z.object({ hidden: z.boolean() }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
