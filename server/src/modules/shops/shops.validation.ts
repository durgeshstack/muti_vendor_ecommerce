import { z } from 'zod';

export const createShopSchema = z.object({
  body: z.object({
    shop_name: z.string({ required_error: 'Shop name is required' }).min(2, 'Shop name must be at least 2 characters'),
    address: z.string({ required_error: 'Address is required' }),
    phone: z.string({ required_error: 'Phone is required' }),
    email: z.string({ required_error: 'Email is required' }).email('Invalid shop email'),
    domain: z.preprocess((val) => (val === '' ? undefined : val), z.string().regex(/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Invalid domain format').optional()),
    subdomain: z.preprocess((val) => (val === '' ? undefined : val), z.string().regex(/^[a-zA-Z0-9-]+$/, 'Subdomain slug must only contain alphanumeric characters and hyphens').optional()),
  }),
});

export const updateShopSchema = z.object({
  body: z.object({
    shop_name: z.string().min(2, 'Shop name must be at least 2 characters').optional(),
    address: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email('Invalid shop email').optional(),
    domain: z.preprocess((val) => (val === '' ? undefined : val), z.string().regex(/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Invalid domain format').optional()),
    subdomain: z.preprocess((val) => (val === '' ? undefined : val), z.string().regex(/^[a-zA-Z0-9-]+$/, 'Subdomain slug must only contain alphanumeric characters and hyphens').optional()),
    status: z.enum(['active', 'inactive']).optional(),
  }),
});

export const shopIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a numeric integer'),
  }),
});

export type CreateShopInput = z.infer<typeof createShopSchema>['body'];
export type UpdateShopInput = z.infer<typeof updateShopSchema>['body'];
