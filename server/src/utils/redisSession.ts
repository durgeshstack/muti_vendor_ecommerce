import { redisClient } from '../config/redis';
import { db } from '../config/db';

export interface SessionData {
  token: string;
  createdAt: string;
  metadata: {
    device?: string;
    ip?: string;
  };
}

const MAX_SESSIONS = 3;

/**
 * Get the Redis key for a user's sessions
 */
const getSessionKey = (userId: number): string => `user:sessions:${userId}`;

/**
 * Retrieve all active sessions for a user
 */
export const getActiveSessions = async (userId: number): Promise<SessionData[]> => {
  if (!redisClient.isOpen) {
    throw new Error('Redis client is not connected');
  }

  const key = getSessionKey(userId);
  const data = await redisClient.hGetAll(key);

  return Object.values(data).map((val) => JSON.parse(val) as SessionData);
};

/**
 * Revoke/delete the oldest session for a user (FIFO)
 */
export const revokeOldestSession = async (userId: number): Promise<void> => {
  const sessions = await getActiveSessions(userId);
  if (sessions.length === 0) return;

  // Sort sessions by creation date ascending (oldest first)
  sessions.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const oldest = sessions[0];
  const key = getSessionKey(userId);
  await redisClient.hDel(key, oldest.token);
  console.log(`[Redis Session] Revoked oldest session token for userId=${userId} (created at ${oldest.createdAt})`);
};

/**
 * Create a new session for a user, enforcing the MAX_SESSIONS limit
 */
export const createSession = async (
  userId: number,
  token: string,
  metadata: { device?: string; ip?: string }
): Promise<void> => {
  if (!redisClient.isOpen) {
    throw new Error('Redis client is not connected');
  }

  const key = getSessionKey(userId);
  const sessions = await getActiveSessions(userId);

  // If we exceed or reach max session count, revoke oldest sessions until space is available
  if (sessions.length >= MAX_SESSIONS) {
    const overflowCount = sessions.length - MAX_SESSIONS + 1;
    for (let i = 0; i < overflowCount; i++) {
      await revokeOldestSession(userId);
    }
  }

  const sessionData: SessionData = {
    token,
    createdAt: new Date().toISOString(),
    metadata,
  };

  await redisClient.hSet(key, token, JSON.stringify(sessionData));
  console.log(`[Redis Session] Created new session for userId=${userId}. Count is now ${Math.min(sessions.length + 1, MAX_SESSIONS)}.`);
};

/**
 * Wipe all active Redis sessions for all users belonging to a shop
 */
export const revokeAllShopSessions = async (shopId: number): Promise<void> => {
  if (!redisClient.isOpen) {
    throw new Error('Redis client is not connected');
  }

  // Retrieve user IDs belonging to the shop from the database
  const users = await db('users').select('id').where({ shop_id: shopId });
  if (users.length === 0) return;

  const pipeline = redisClient.multi();
  for (const user of users) {
    pipeline.del(getSessionKey(user.id));
  }

  await pipeline.exec();
  console.log(`[Redis Session] Revoked all sessions for ${users.length} users belonging to shopId=${shopId}`);
};
