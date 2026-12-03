import { z } from 'zod';

export const listItemsSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ categoryId: z.string().min(1) }),
});

export const createItemSchema = z.object({
  body: z.object({
    categoryId: z.string().min(1),
    name: z.string().trim().min(1).max(40),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const itemIdParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
