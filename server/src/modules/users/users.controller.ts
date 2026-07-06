import { Request, Response } from 'express';
import { UsersService } from './users.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse } from '../../utils/sendResponse';
import { createSession, getActiveSessions } from '../../utils/redisSession';
import { redisClient } from '../../config/redis';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  verifyAccessToken,
  generateResetToken,
} from '../../utils/jwt';

const usersService = new UsersService();

export const createUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const newUser = await usersService.createUser(req.body);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'User created successfully',
    data: newUser,
  });
});

export const getUserById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = parseInt(req.params.id, 10);
  const user = await usersService.getUserById(userId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'User retrieved successfully',
    data: user,
  });
});

export const getAllUsers = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const users = await usersService.getAllUsers();
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Users retrieved successfully',
    data: users,
  });
});

export const updateUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = parseInt(req.params.id, 10);
  const updatedUser = await usersService.updateUser(userId, req.body);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'User updated successfully',
    data: updatedUser,
  });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = parseInt(req.params.id, 10);
  await usersService.deleteUser(userId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'User deleted successfully',
  });
});

export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  const user = await usersService.login(email, password);

  // Generate real JWT tokens
  const accessToken = generateAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
    shop_id: user.shop_id,
  });

  const refreshToken = generateRefreshToken({ id: user.id });

  // Capture client metadata
  const device = req.headers['user-agent'] || 'Unknown Device';
  const ip = req.ip || '127.0.0.1';

  // Enforce max active sessions (Limit = 3, FIFO) in Redis using the Refresh Token
  await createSession(user.id, refreshToken, { device, ip });

  // Set HTTP-only cookies
  const isProduction = env.NODE_ENV === 'production';
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000, // 15 mins
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Login successful',
    data: user ,
  });
});

export const logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies.refreshToken;
  
  if (token) {
    try {
      const decoded = verifyRefreshToken(token);
      const key = `user:sessions:${decoded.id}`;
      await redisClient.hDel(key, token);
    } catch (e) {
      // Ignore invalid/expired tokens and proceed to clear cookies
    }
  }

  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Logged out successfully',
  });
});

export const refreshToken = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies.refreshToken;
  if (!token) {
    throw new ApiError(401, 'Refresh token not found');
  }

  // 1. Verify Refresh Token
  let decoded: { id: number };
  try {
    decoded = verifyRefreshToken(token);
  } catch (error) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const userId = decoded.id;

  // 2. Verify Session exists in Redis
  const activeSessions = await getActiveSessions(userId);
  const sessionExists = activeSessions.some((s) => s.token === token);
  if (!sessionExists) {
    throw new ApiError(401, 'Session has expired or been revoked');
  }

  // Retrieve user to generate payload
  const user = await usersService.getUserById(userId);

  // 3. Rotate tokens (generate new ones)
  const newAccessToken = generateAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
    shop_id: user.shop_id,
  });

  const newRefreshToken = generateRefreshToken({ id: user.id });

  // 4. Update session in Redis (delete old token, add new token)
  const key = `user:sessions:${userId}`;
  await redisClient.hDel(key, token);

  const device = req.headers['user-agent'] || 'Unknown Device';
  const ip = req.ip || '127.0.0.1';
  await createSession(userId, newRefreshToken, { device, ip });

  // 5. Update cookies
  const isProduction = env.NODE_ENV === 'production';
  res.cookie('accessToken', newAccessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000, // 15 mins
  });

  res.cookie('refreshToken', newRefreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Tokens refreshed successfully',
  });
});

export const forgetPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;
  const user = await usersService.getUserByEmail(email);

  // Generate a short-lived recovery token (expires in 15 mins)
  const resetToken = generateResetToken({ id: user.id });

  // In a real app, send resetToken via email. Here, we send it in the API response for testing.
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Password reset link generated successfully',
    data: { resetToken },
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { token, password } = req.body;

  // 1. Verify Reset Token
  let decoded: { id: number };
  try {
    decoded = verifyAccessToken(token); // Uses same access secret
  } catch (error) {
    throw new ApiError(400, 'Invalid or expired reset token');
  }

  // 2. Update user's password and wipe sessions (handled in service)
  await usersService.updateUserPassword(decoded.id, password);

  // 3. Clear auth cookies
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Password reset successful. All active sessions have been logged out.',
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, 'Unauthorized');
  }

  const user = await usersService.getUserById(req.user.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Current user profile retrieved successfully',
    data: user,
  });
});
