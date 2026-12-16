import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email());

export const registerSchema = z.object({
  username: z.string().trim().min(3).max(30),
  email,
  password: z
    .string()
    .min(6)
    // bcrypt ignores everything after 72 bytes (a Hebrew letter takes 2)
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long (max 72 bytes)'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(200),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
