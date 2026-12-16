import { z } from 'zod';

export const userQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateRoleSchema = z.object({
  role: z.enum(['user', 'admin']),
});

export type UserQuery = z.infer<typeof userQuerySchema>;
