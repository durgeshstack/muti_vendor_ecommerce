import { z } from 'zod';

// ID param schema for paths like /:id
export const brandIdParamSchema = z.object({
    params: z.object({
        id: z.string().regex(/^\d+$/, 'Brand ID must be a valid number'),
    }),
});

export const createBrandSchema = z.object({
    body: z.object({
        name: z.string({ required_error: 'Brand name is required' }).min(2, 'Brand name must be at least 2 characters'),
    }),
});

export const updateBrandSchema = z.object({
    params: z.object({
        id: z.string().regex(/^\d+$/, 'Brand ID must be a valid number'),
    }),
    body: z.object({
        name: z.string().min(2, 'Brand name must be at least 2 characters').optional(),
        is_global: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional(),
    }),
});

export const getAllBrandsSchema = z.object({
    query: z.object({
        shop_id: z.string().optional(),
        is_global: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional(),
        search: z.string().optional(),
        page: z.string().regex(/^\d+$/).optional(),
        limit: z.string().regex(/^\d+$/).optional(),
    }),
});

export type CreateBrandDto = z.infer<typeof createBrandSchema>['body'];
export type UpdateBrandDto = z.infer<typeof updateBrandSchema>['body'];
export type GetAllBrandsDto = z.infer<typeof getAllBrandsSchema>['query'];
