import { Router } from "express";
import { brandController } from "./brands.controller";
import { createBrandSchema, updateBrandSchema, brandIdParamSchema, getAllBrandsSchema } from "./brands.validation";
import { validate } from "../../middlewares/validate";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { upload } from "../../middlewares/multer.middleware";

const router = Router();

// POST /api/v1/brands
// Accessible by Admin (creates shop brand) & Super Admin (can create global brand)
router.post(
  '/',
  authenticate,
  authorize(['admin', 'super_admin']),
  upload.single('logo'),
  validate(createBrandSchema),
  brandController.createBrand
);

// GET /api/v1/brands
// Accessible by all authenticated users (returns global + shop brands if admin/staff, global only if customer)
router.get(
  '/',
  authenticate,
  validate(getAllBrandsSchema),
  brandController.getAllBrands
);

// GET /api/v1/brands/:id
router.get(
  '/:id',
  authenticate,
  validate(brandIdParamSchema),
  brandController.getBrandById
);

// PATCH /api/v1/brands/:id
// Accessible by Admin (for shop brand) & Super Admin
router.patch(
  '/:id',
  authenticate,
  authorize(['admin', 'super_admin']),
  upload.single('logo'),
  validate(updateBrandSchema),
  brandController.updateBrand
);

// DELETE /api/v1/brands/:id
// Accessible by Admin (for shop brand) & Super Admin
router.delete(
  '/:id',
  authenticate,
  authorize(['admin', 'super_admin']),
  validate(brandIdParamSchema),
  brandController.deleteBrand
);

export default router;