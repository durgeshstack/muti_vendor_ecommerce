import { Router } from 'express';
import {
  createUser,
  getUserById,
  getAllUsers,
  updateUser,
  deleteUser,
  login,
  logout,
  refreshToken,
  forgetPassword,
  resetPassword,
  getMe,
} from './users.controller';
import { validate } from '../../middlewares/validate';
import { authenticate } from '../../middlewares/auth.middleware';
import {
  createUserSchema,
  updateUserSchema,
  userIdParamSchema,
  loginSchema,
  forgetPasswordSchema,
  resetPasswordSchema,
} from './users.validation';
import { z } from 'zod';

const router = Router();

// POST /login - Authenticate user
router.post('/login', validate(loginSchema), login);

// POST /logout - Log out user and clear session
router.post('/logout', logout);

// POST /refresh-token - Refresh expired access token
router.post('/refresh-token', refreshToken);

// POST /forget-password - Request recovery token
router.post('/forget-password', validate(forgetPasswordSchema), forgetPassword);

// POST /reset-password - Reset password using recovery token
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);

// GET / - Get all users
router.get('/', getAllUsers);

// GET /me - Get authenticated user profile
router.get('/me', authenticate, getMe);

// GET /:id - Get user by ID (validated params)
router.get('/:id', validate(userIdParamSchema), getUserById);

// POST / - Create a new user (validated body)
router.post('/', validate(createUserSchema), createUser);

// PATCH /:id - Update user details (validated params & body)
const patchUserSchema = z.object({
  params: userIdParamSchema.shape.params,
  body: updateUserSchema.shape.body,
});
router.patch('/:id', validate(patchUserSchema), updateUser);

// DELETE /:id - Delete user by ID (validated params)
router.delete('/:id', validate(userIdParamSchema), deleteUser);

export default router;
