import { z } from 'zod';

export const loginSchema = z.object({
  userName: z.string().trim().min(2, 'Username must be at least 2 characters.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const registerSchema = z
  .object({
    userName: z.string().trim().min(2, 'Username must be at least 2 characters.'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters.')
      .regex(/[A-Z]/, 'Password must contain at least 1 uppercase letter.')
      .regex(/[a-z]/, 'Password must contain at least 1 lowercase letter.')
      .regex(/[0-9]/, 'Password must contain at least 1 number.')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least 1 special character.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
