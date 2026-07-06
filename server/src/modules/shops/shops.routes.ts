import { Router } from 'express';
import multer from 'multer';
import { createShop, getShopById, updateShop, getAllShops, deleteShop, resolveShop } from './shops.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate';
import { createShopSchema, updateShopSchema, shopIdParamSchema } from './shops.validation';
import { z } from 'zod';

const router = Router();

// GET /api/v1/shops/resolve (Public endpoint to resolve shop metadata)
router.get('/resolve', resolveShop);

// Configure Multer storage engine in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // limit size to 5MB
  },
});

const logoFields = upload.fields([
  { name: 'logo_small', maxCount: 1 },
  { name: 'logo_medium', maxCount: 1 },
  { name: 'logo_large', maxCount: 1 },
]);

// POST /api/v1/shops (Super Admin only)
router.post(
  '/',
  authenticate,
  authorize(['super_admin']),
  logoFields,
  validate(createShopSchema),
  createShop
);

// GET /api/v1/shops (Super Admin only)
router.get(
  '/',
  authenticate,
  authorize(['super_admin']),
  getAllShops
);

// GET /api/v1/shops/:id (Admin/Super Admin)
router.get(
  '/:id',
  authenticate,
  authorize(['admin', 'super_admin']),
  validate(shopIdParamSchema),
  getShopById
);

// PATCH /api/v1/shops/:id (Admin/Super Admin)
const patchShopValidationSchema = z.object({
  params: shopIdParamSchema.shape.params,
  body: updateShopSchema.shape.body,
});

router.patch(
  '/:id',
  authenticate,
  authorize(['admin', 'super_admin']),
  logoFields,
  validate(patchShopValidationSchema),
  updateShop
);

// DELETE /api/v1/shops/:id (Super Admin only)
router.delete(
  '/:id',
  authenticate,
  authorize(['super_admin']),
  validate(shopIdParamSchema),
  deleteShop
);

export default router;
