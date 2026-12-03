import { z } from 'zod';

const ACCOUNT_TYPES = ['cash', 'bank', 'credit_card', 'wallet', 'savings', 'other'];

export const createAccountSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(60),
    type: z.enum(ACCOUNT_TYPES),
    currency: z.string().trim().length(3).default('INR'),
    openingBalanceMinor: z.coerce.number().int().default(0),
    icon: z.string().trim().optional(),
    color: z.string().trim().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateAccountSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(60).optional(),
    type: z.enum(ACCOUNT_TYPES).optional(),
    icon: z.string().trim().optional(),
    color: z.string().trim().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const accountIdParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});
