import { db } from '../../config/db';
import { redisClient } from '../../config/redis';
import { ApiError } from '../../utils/ApiError';
import { CreateUserInput, UpdateUserInput } from './users.validation';

export interface User {
  id: number;
  email: string;
  password?: string;
  name: string;
  role: 'super_admin' | 'admin' | 'staff' | 'customer' | 'vendor';
  shop_id?: number | null;
  created_at: Date;
  updated_at: Date;
}

export class UsersService {
  /**
   * Create a new user
   */
  public async createUser(data: CreateUserInput): Promise<Omit<User, 'password'>> {
    // Check if email already exists
    const existingUser = await db<User>('users')
      .where({ email: data.email })
      .first();

    if (existingUser) {
      throw new ApiError(400, 'User with this email already exists');
    }

    // In a real application, make sure to hash the password here (e.g., using bcrypt)
    const [newUser] = await db<User>('users')
      .insert({
        email: data.email,
        password: data.password, // Ideally hashed
        name: data.name,
        role: data.role || 'customer',
        shop_id: data.shop_id || null,
      })
      .returning(['id', 'email', 'name', 'role', 'shop_id', 'created_at', 'updated_at']);

    return newUser;
  }

  /**
   * Get user by ID
   */
  public async getUserById(id: number): Promise<Omit<User, 'password'>> {
    const user = await db<User>('users')
      .select('id', 'email', 'name', 'role', 'shop_id', 'created_at', 'updated_at')
      .where({ id })
      .first();

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return user;
  }

  /**
   * List all users
   */
  public async getAllUsers(): Promise<Omit<User, 'password'>[]> {
    const users = await db<User>('users')
      .select('id', 'email', 'name', 'role', 'shop_id', 'created_at', 'updated_at')
      .orderBy('created_at', 'desc');

    return users;
  }

  /**
   * Update user details
   */
  public async updateUser(id: number, data: UpdateUserInput): Promise<Omit<User, 'password'>> {
    // Check if user exists
    const user = await db<User>('users').where({ id }).first();
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // If updating email, check for duplicate
    if (data.email && data.email !== user.email) {
      const duplicateEmail = await db<User>('users')
        .where({ email: data.email })
        .whereNot({ id })
        .first();

      if (duplicateEmail) {
        throw new ApiError(400, 'Email is already in use by another user');
      }
    }

    const [updatedUser] = await db<User>('users')
      .where({ id })
      .update({
        ...data,
        updated_at: db.fn.now(),
      })
      .returning(['id', 'email', 'name', 'role', 'shop_id', 'created_at', 'updated_at']);

    return updatedUser;
  }

  /**
   * Delete a user
   */
  public async deleteUser(id: number): Promise<void> {
    const user = await db<User>('users').where({ id }).first();
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    await db<User>('users').where({ id }).del();
  }

  /**
   * Authenticate a user by email and password
   */
  public async login(email: string, password: string): Promise<Omit<User, 'password'>> {
    const user = await db<User>('users').where({ email }).first();

    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    // Verify mock password (in production, use bcrypt.compare)
    if (user.password !== password) {
      throw new ApiError(401, 'Invalid email or password');
    }

    // If user belongs to a shop, verify if it is active
    if (user.shop_id) {
      const shop = await db('shops').select('status').where({ id: user.shop_id }).first();
      if (shop && shop.status === 'inactive') {
        throw new ApiError(403, 'Your shop account is deactivated');
      }
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Get user profile by email
   */
  public async getUserByEmail(email: string): Promise<User> {
    const user = await db<User>('users').where({ email }).first();
    if (!user) {
      throw new ApiError(404, 'User with this email does not exist');
    }
    return user;
  }

  /**
   * Update user's password and invalidate all of their active sessions
   */
  public async updateUserPassword(id: number, newPassword: string): Promise<void> {
    await db<User>('users')
      .where({ id })
      .update({
        password: newPassword, // Ideally hashed using bcrypt
        updated_at: db.fn.now(),
      });

    // Revoke all active Redis sessions for this user (force logout everywhere)
    await redisClient.del(`user:sessions:${id}`);
    console.log(`[Users Service] Password reset completed for userId=${id}. Purged all active sessions.`);
  }
}
