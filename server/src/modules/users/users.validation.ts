import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
    password: z.string({ required_error: 'Password is required' }).min(6, 'Password must be at least 6 characters long'),
    name: z.string({ required_error: 'Name is required' }).min(2, 'Name must be at least 2 characters long'),
    role: z.enum(['admin', 'staff', 'customer', 'vendor']).default('customer'),
    shop_id: z.number().positive().optional(),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address').optional(),
    password: z.string().min(6, 'Password must be at least 6 characters long').optional(),
    name: z.string().min(2, 'Name must be at least 2 characters long').optional(),
    role: z.enum(['admin', 'staff', 'customer', 'vendor']).optional(),
    shop_id: z.number().positive().optional(),
  }),
});

export const userIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a numeric integer'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
    password: z.string({ required_error: 'Password is required' }),
  }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>['body'];
export type UpdateUserInput = z.infer<typeof updateUserSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];

export const forgetPasswordSchema = z.object({
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string({ required_error: 'Reset token is required' }),
    password: z.string({ required_error: 'New password is required' }).min(6, 'Password must be at least 6 characters long'),
  }),
});

export type ForgetPasswordInput = z.infer<typeof forgetPasswordSchema>['body'];
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>['body'];
