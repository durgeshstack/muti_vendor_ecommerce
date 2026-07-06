import { Request, Response } from 'express';
import { ShopsService } from './shops.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/sendResponse';
import { ApiError } from '../../utils/ApiError';

const shopsService = new ShopsService();

export const createShop = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const user = req.user;

  // 1. Enforce super_admin role check
  if (!user || user.role !== 'super_admin') {
    throw new ApiError(403, 'Forbidden: Only super_admin can register a shop');
  }

  // 2. Validate uploaded logo files from req.files dictionary
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

  if (!files || !files.logo_small?.[0] || !files.logo_medium?.[0] || !files.logo_large?.[0]) {
    throw new ApiError(400, 'Bad Request: All three logos (logo_small, logo_medium, logo_large) must be uploaded as files');
  }

  const logoFiles = {
    logo_small: files.logo_small[0],
    logo_medium: files.logo_medium[0],
    logo_large: files.logo_large[0],
  };

  const shop = await shopsService.createShop(req.body, logoFiles);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Shop created successfully',
    data: shop,
  });
});

export const getShopById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const shopId = parseInt(req.params.id, 10);
  const user = req.user;

  if (!user) {
    throw new ApiError(401, 'Authentication required');
  }

  if (user.role !== 'super_admin' && (user.role !== 'admin' || user.shop_id !== shopId)) {
    throw new ApiError(403, 'Forbidden: You do not have permission to view this shop');
  }

  const shop = await shopsService.getShopById(shopId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Shop retrieved successfully',
    data: shop,
  });
});

export const updateShop = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const shopId = parseInt(req.params.id, 10);
  const user = req.user;

  if (!user) {
    throw new ApiError(401, 'Authentication required');
  }

  if (user.role !== 'super_admin' && (user.role !== 'admin' || user.shop_id !== shopId)) {
    throw new ApiError(403, 'Forbidden: You do not have permission to update this shop');
  }

  // 1. Extract optional updated logo files
  const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
  const logoFiles: { logo_small?: Express.Multer.File; logo_medium?: Express.Multer.File; logo_large?: Express.Multer.File } = {};

  if (files?.logo_small?.[0]) logoFiles.logo_small = files.logo_small[0];
  if (files?.logo_medium?.[0]) logoFiles.logo_medium = files.logo_medium[0];
  if (files?.logo_large?.[0]) logoFiles.logo_large = files.logo_large[0];

  const updatedShop = await shopsService.updateShop(shopId, req.body, logoFiles);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Shop updated successfully',
    data: updatedShop,
  });
});

export const deleteShop = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const shopId = parseInt(req.params.id, 10);
  const user = req.user;

  if (!user || user.role !== 'super_admin') {
    throw new ApiError(403, 'Forbidden: Only super_admin can delete shops');
  }

  await shopsService.deleteShop(shopId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Shop deleted successfully',
  });
});

export const getAllShops = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const user = req.user;

  if (!user || user.role !== 'super_admin') {
    throw new ApiError(403, 'Forbidden: Only super_admin can access all shops');
  }

  const search = req.query.search as string | undefined;
  const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

  const { shops, total } = await shopsService.getAllShops({ search, page, limit });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Shops retrieved successfully',
    data: {
      data: shops,
      meta: {
        total,
        page: page || 1,
        limit: limit || 10
      }
    },
  });
});

export const resolveShop = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const domainQuery = req.query.domain as string;
  if (!domainQuery) {
    throw new ApiError(400, 'domain query parameter is required');
  }

  const shop = await shopsService.resolveShop(domainQuery);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Shop resolved successfully',
    data: shop,
  });
});
