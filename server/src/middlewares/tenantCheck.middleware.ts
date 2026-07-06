import { Request, Response, NextFunction } from 'express';
import { db } from '../config/db';
import { redisClient } from '../config/redis';
import { ApiError } from '../utils/ApiError';

// Extend Express Request type to include a user property
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        role: string;
        shop_id?: number | null;
      };
    }
  }
}

/**
 * Middleware that checks if the request user's shop is currently active.
 * Utilizes Redis cache to bypass database lookup on every request.
 */
export const tenantCheck = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const user = req.user;

  // If there's no user, or user does not belong to any shop (e.g., system admin), pass
  if (!user || !user.shop_id) {
    return next();
  }

  const shopId = user.shop_id;
  const cacheKey = `shop:status:${shopId}`;

  try {
    if (!redisClient.isOpen) {
      throw new Error('Redis client is not connected');
    }

    // 1. Check shop status in Redis
    let status = await redisClient.get(cacheKey);

    if (!status) {
      // 2. Fallback: Query database
      const shop = await db('shops').select('status').where({ id: shopId }).first();

      if (!shop) {
        return next(new ApiError(404, 'Associated shop not found'));
      }

      status = shop.status;
      // Cache status in Redis for 1 hour
      await redisClient.set(cacheKey, shop.status, { EX: 3600 });
    }

    // 3. Reject if inactive
    if (status === 'inactive') {
      return next(new ApiError(403, 'Your shop account is deactivated'));
    }

    next();
  } catch (error) {
    next(error);
  }
};
