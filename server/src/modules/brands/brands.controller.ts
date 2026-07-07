import { db } from "../../config/db";
import { ApiError } from "../../utils/ApiError";
import { sendResponse } from "../../utils/sendResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { Request, Response } from 'express';
import { ROLES } from "../../constant";
import { generateSlug, normalizedText } from "../../utils/helper";
import { uploadFile, deleteFileFromUrl } from '../../utils/storage.util';

class BrandController {
    private table = 'brands';

    createBrand = asyncHandler(async (req: Request, res: Response) => {
        const user = req.user;
        const payload = req.body;
        const file = req.file;

        if (!user) {
            throw new ApiError(401, "Authentication required");
        }

        if (user.role === ROLES.SUPER_ADMIN) {
            payload['is_global'] = true;
        } else if (user.role === ROLES.ADMIN) {
            if (!user.shop_id) {
                throw new ApiError(400, "Admin must be associated with a shop to create a brand");
            }
            payload['is_global'] = false;
            payload['shop_id'] = user.shop_id;
        } else {
            throw new ApiError(403, "Forbidden: Only admins or super_admins can create brands");
        }

        const name = normalizedText(payload.name);
        if (!name) {
            throw new ApiError(400, "Invalid brand name");
        }
        const slug = generateSlug(name);

        if (!slug) {
            throw new ApiError(400, "Invalid brand slug");
        }

        const existingBrand = await db(this.table).where({ slug, is_deleted: false }).first();
        if (existingBrand) {
            throw new ApiError(400, "Brand already exists");
        }

        // Handle Logo Upload
        let logoUrl = null;
        if (file) {
            const domainOrShop = payload['is_global'] ? 'global' : `shop_${payload['shop_id']}`;
            const timestamp = Date.now();
            const destination = `brands/${domainOrShop}/${timestamp}/${file.originalname}`;
            logoUrl = await uploadFile(file.buffer, destination, file.mimetype);
        }

        const [brand] = await db(this.table).insert({
            ...payload,
            slug,
            logo: logoUrl
        }).returning('*');

        return sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Brand created successfully",
            data: brand
        });
    });

    updateBrand = asyncHandler(async (req: Request, res: Response) => {
        const brandId = parseInt(req.params.id, 10);
        const user = req.user;
        const payload = req.body;
        const file = req.file;

        if (!user) {
            throw new ApiError(401, "Authentication required");
        }

        const brand = await db(this.table).where({ id: brandId, is_deleted: false }).first();
        if (!brand) {
            throw new ApiError(404, "Brand not found");
        }

        // Permissions Check
        if (user.role === ROLES.SUPER_ADMIN && !brand.is_global) {
            throw new ApiError(403, "Forbidden: Super Admins cannot update shop-specific brands");
        }
        if (user.role !== ROLES.SUPER_ADMIN && (brand.shop_id !== user.shop_id || brand.is_global)) {
            throw new ApiError(403, "Forbidden: You do not have permission to update this brand");
        }

        // Handle Name & Slug Updates
        let newSlug = brand.slug;
        if (payload.name) {
            const name = normalizedText(payload.name);
            if (!name) throw new ApiError(400, "Invalid brand name");
            newSlug = generateSlug(name);
            
            if (newSlug !== brand.slug) {
                const existingBrand = await db(this.table).where({ slug: newSlug, is_deleted: false }).whereNot({ id: brandId }).first();
                if (existingBrand) {
                    throw new ApiError(400, "Brand with this name already exists");
                }
            }
        }

        // Handle Logo Upload
        let logoUrl = brand.logo;
        if (file) {
            const domainOrShop = brand.is_global ? 'global' : `shop_${brand.shop_id}`;
            const timestamp = Date.now();
            const destination = `brands/${domainOrShop}/${timestamp}/${file.originalname}`;
            logoUrl = await uploadFile(file.buffer, destination, file.mimetype);

            if (brand.logo) {
                try {
                    await deleteFileFromUrl(brand.logo);
                } catch (err) {
                    console.warn('[Brand Controller] Failed to remove old logo:', err);
                }
            }
        }

        const updateData: any = {
            ...payload,
            slug: newSlug,
            logo: logoUrl
        };
        // Ensure malicious users don't update ID or global flag
        delete updateData.id;
        delete updateData.shop_id;

        if (user.role !== ROLES.SUPER_ADMIN) {
             delete updateData.is_global;
        }

        const [updatedBrand] = await db(this.table)
            .where({ id: brandId })
            .update(updateData)
            .returning('*');

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Brand updated successfully",
            data: updatedBrand
        });
    });

    getAllBrands = asyncHandler(async (req: Request, res: Response) => {
        const user = req.user;
        
        const search = req.query.search as string | undefined;
        const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
        const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
        const is_global = req.query.is_global;

        const query = db(this.table).where({ is_deleted: false });

        // Scoping based on role
        if (user?.role !== ROLES.SUPER_ADMIN) {
            const shopId = user?.shop_id || null;
            if (shopId) {
                query.whereRaw('("shop_id" = ? OR "is_global" = true)', [shopId]);
            } else {
                query.where({ is_global: true });
            }
        } else {
            // Super admin ONLY views global brands (can't see shop-specific brands)
            query.where({ is_global: true });
        }

        if (search) {
            query.where('name', 'ilike', `%${search}%`);
        }

        const countQuery = query.clone();
        const countResult = await countQuery.count<{ count: string | number }>('* as count').first();
        const total = parseInt(String(countResult?.count || 0), 10);

        const offset = (page - 1) * limit;
        const brands = await query.select('*').orderBy('created_at', 'desc').limit(limit).offset(offset);

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Brands retrieved successfully",
            data: {
                data: brands,
                meta: { total, page, limit }
            }
        });
    });

    getBrandById = asyncHandler(async (req: Request, res: Response) => {
        const brandId = parseInt(req.params.id, 10);
        const user = req.user;

        const brand = await db(this.table).where({ id: brandId, is_deleted: false }).first();
        if (!brand) {
            throw new ApiError(404, "Brand not found");
        }

        // Permissions Check
        if (user?.role === ROLES.SUPER_ADMIN && !brand.is_global) {
            throw new ApiError(403, "Forbidden: Super Admins cannot view shop-specific brands");
        }
        if (user?.role !== ROLES.SUPER_ADMIN && brand.shop_id !== user?.shop_id && !brand.is_global) {
            throw new ApiError(403, "Forbidden: You do not have permission to view this brand");
        }

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Brand retrieved successfully",
            data: brand
        });
    });

    deleteBrand = asyncHandler(async (req: Request, res: Response) => {
        const brandId = parseInt(req.params.id, 10);
        const user = req.user;

        if (!user) {
            throw new ApiError(401, "Authentication required");
        }

        const brand = await db(this.table).where({ id: brandId, is_deleted: false }).first();
        if (!brand) {
            throw new ApiError(404, "Brand not found");
        }

        // Permissions Check
        if (user.role === ROLES.SUPER_ADMIN && !brand.is_global) {
            throw new ApiError(403, "Forbidden: Super Admins cannot delete shop-specific brands");
        }
        if (user.role !== ROLES.SUPER_ADMIN && (brand.shop_id !== user.shop_id || brand.is_global)) {
            throw new ApiError(403, "Forbidden: You do not have permission to delete this brand");
        }

        // Soft delete
        await db(this.table).where({ id: brandId }).update({ is_deleted: true });

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Brand deleted successfully"
        });
    });
}

export const brandController = new BrandController();