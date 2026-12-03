import { z } from 'zod';

export const listUsersSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.enum(['active', 'suspended']).optional(),
    search: z.string().trim().max(100).optional(),
  }),
});

export const setUserStatusSchema = z.object({
  body: z.object({ status: z.enum(['active', 'suspended']) }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const createGlobalCategorySchema = z.object({
  body: z.object({
    type: z.enum(['expense', 'income']),
    name: z.string().trim().min(1).max(40),
    icon: z.string().trim().optional(),
    color: z.string().trim().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const createGlobalItemSchema = z.object({
  body: z.object({ categoryId: z.string().min(1), name: z.string().trim().min(1).max(40) }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const idParamSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const createAnnouncementSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(120),
    body: z.string().trim().min(1).max(2000),
    expiresAt: z.coerce.date().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const publishAnnouncementSchema = z.object({
  body: z.object({ publish: z.boolean() }),
  query: z.object({}).optional(),
  params: z.object({ id: z.string().min(1) }),
});

export const updateSettingsSchema = z.object({
  body: z.object({
    appName: z.string().trim().min(1).max(60).optional(),
    registrationEnabled: z.boolean().optional(),
    maintenanceMode: z.boolean().optional(),
    supportEmail: z.string().trim().email().or(z.literal('')).optional(),
    defaultCurrency: z.string().trim().length(3).optional(),
    defaultTimezone: z.string().trim().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const listAuditLogsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(50),
  }),
});
