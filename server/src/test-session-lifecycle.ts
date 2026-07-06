import { db } from './config/db';
import { connectRedis, redisClient } from './config/redis';
import { createSession, getActiveSessions } from './utils/redisSession';
import { ShopsService } from './modules/shops/shops.service';
import { UsersService } from './modules/users/users.service';
import { tenantCheck } from './middlewares/tenantCheck.middleware';
import { Request, Response } from 'express';
import { ApiError } from './utils/ApiError';
import { authenticate } from './middlewares/auth.middleware';
import { login, refreshToken, forgetPassword, resetPassword } from './modules/users/users.controller';
import { verifyAccessToken } from './utils/jwt';

const shopsService = new ShopsService();
const usersService = new UsersService();

const runTests = async () => {
  try {
    console.log('🔄 Initializing database schema...');
    await db.schema.dropTableIfExists('users');
    await db.schema.dropTableIfExists('shops');

    await db.schema.createTable('shops', (table) => {
      table.increments('id').primary();
      table.string('shop_name').notNullable();
      table.string('address').notNullable();
      table.string('phone').notNullable();
      table.string('email').notNullable();
      table.enu('status', ['active', 'inactive']).defaultTo('active').notNullable();
      table.string('logo_small').notNullable();
      table.string('logo_medium').notNullable();
      table.string('logo_large').notNullable();
      table.string('domain').nullable();
      table.string('subdomain').unique().nullable();
      table.timestamps(true, true);
    });

    await db.schema.createTable('users', (table) => {
      table.increments('id').primary();
      table.string('email').unique().notNullable();
      table.string('password').notNullable();
      table.string('name').notNullable();
      table.enu('role', ['super_admin', 'admin', 'staff', 'customer', 'vendor']).defaultTo('customer').notNullable();
      table.integer('shop_id').unsigned().references('id').inTable('shops').onDelete('CASCADE');
      table.timestamps(true, true);
    });
    console.log('✅ Database schema reset & created.');

    console.log('🔄 Connecting to Redis...');
    await connectRedis();
    console.log('✅ Redis connected.');

    // Create a Shop and User
    const mockFile = (name: string): Express.Multer.File => ({
      fieldname: name,
      originalname: `${name}.png`,
      encoding: '7bit',
      mimetype: 'image/png',
      buffer: Buffer.from(`mock-content-for-${name}`),
      size: 100,
      stream: null as any,
      destination: '',
      filename: '',
      path: '',
    });

    const shop = await shopsService.createShop({
      shop_name: 'Test Shop',
      address: '123 Test St',
      phone: '123-456-7890',
      email: 'test@shop.com',
    }, {
      logo_small: mockFile('logo_small'),
      logo_medium: mockFile('logo_medium'),
      logo_large: mockFile('logo_large'),
    });

    const user = await usersService.createUser({
      email: 'user@test.com',
      password: 'password123',
      name: 'Test User',
      role: 'admin',
      shop_id: shop.id,
    });

    // 1. Test JWT login and cookies
    console.log('\n--- Test 1: User Login (Access & Refresh JWT Cookies) ---');
    const mockCookies: Record<string, string> = {};
    const mockReqLogin = {
      body: { email: 'user@test.com', password: 'password123' },
      headers: { 'user-agent': 'Test Agent' },
      ip: '127.0.0.1',
    } as unknown as Request;

    const mockResLogin = {
      cookie: (name: string, value: string) => {
        mockCookies[name] = value;
      },
      status: (code: number) => ({
        json: (data: any) => {
          console.log(`Login response status=${code}:`, data);
        },
      }),
    } as unknown as Response;

    await login(mockReqLogin, mockResLogin, () => {});

    if (mockCookies.accessToken && mockCookies.refreshToken) {
      console.log('✅ Success: Access and Refresh tokens successfully issued via cookies.');
    } else {
      throw new Error('❌ Failure: Authentication cookies not issued!');
    }

    // Verify Redis has the session
    let activeSessions = await getActiveSessions(user.id);
    console.log(`Active Redis Sessions count (Expected: 1):`, activeSessions.length);
    if (activeSessions.some((s) => s.token === mockCookies.refreshToken)) {
      console.log('✅ Success: Active refresh token registered in Redis session.');
    } else {
      throw new Error('❌ Failure: Session not found in Redis!');
    }

    // 2. Test token rotation
    console.log('\n--- Test 2: Token Rotation (Refresh Token) ---');
    const mockReqRefresh = {
      cookies: { refreshToken: mockCookies.refreshToken },
      headers: { 'user-agent': 'Test Agent Rotated' },
      ip: '127.0.0.2',
    } as unknown as Request;

    const mockCookiesRotated: Record<string, string> = {};
    const mockResRefresh = {
      cookie: (name: string, value: string) => {
        mockCookiesRotated[name] = value;
      },
      status: (code: number) => ({
        json: (data: any) => {
          console.log(`Refresh response status=${code}:`, data);
        },
      }),
      clearCookie: (name: string) => {
        delete mockCookiesRotated[name];
      },
    } as unknown as Response;

    await refreshToken(mockReqRefresh, mockResRefresh, () => {});

    if (mockCookiesRotated.accessToken && mockCookiesRotated.refreshToken) {
      console.log('✅ Success: Rotated access and refresh tokens issued.');
    } else {
      throw new Error('❌ Failure: Token rotation failed.');
    }

    // Verify Redis session is rotated (old deleted, new created)
    activeSessions = await getActiveSessions(user.id);
    const oldExists = activeSessions.some((s) => s.token === mockCookies.refreshToken);
    const newExists = activeSessions.some((s) => s.token === mockCookiesRotated.refreshToken);
    if (!oldExists && newExists) {
      console.log('✅ Success: Old Redis session was deleted, and new rotated session is saved.');
    } else {
      throw new Error('❌ Failure: Redis session rotation checks failed.');
    }

    // 3. Test Forget Password flow
    console.log('\n--- Test 3: Forget Password Token Generation ---');
    let resetToken: string = '';
    const mockReqForget = {
      body: { email: 'user@test.com' },
    } as unknown as Request;

    const mockResForget = {
      status: (code: number) => ({
        json: (response: any) => {
          resetToken = response.data.resetToken;
          console.log(`Forget password link generated successfully status=${code}`);
        },
      }),
    } as unknown as Response;

    await forgetPassword(mockReqForget, mockResForget, () => {});
    if (resetToken) {
      const decodedReset = verifyAccessToken(resetToken);
      if (decodedReset.id === user.id) {
        console.log('✅ Success: Valid recovery token generated containing user ID.');
      } else {
        throw new Error('❌ Failure: User ID missing or mismatch in reset token.');
      }
    } else {
      throw new Error('❌ Failure: Reset token not generated.');
    }

    // 4. Test Reset Password flow and Session Purging
    console.log('\n--- Test 4: Reset Password & All Session Purge ---');
    const mockReqReset = {
      body: { token: resetToken, password: 'newSecurePassword999' },
    } as unknown as Request;

    let clearedCookies: string[] = [];
    const mockResReset = {
      clearCookie: (name: string) => {
        clearedCookies.push(name);
      },
      status: (code: number) => ({
        json: (response: any) => {
          console.log(`Reset response status=${code}:`, response.message);
        },
      }),
    } as unknown as Response;

    await resetPassword(mockReqReset, mockResReset, () => {});

    // Verify user password updated in DB
    const userInDb = await db('users').where({ id: user.id }).first();
    if (userInDb && userInDb.password === 'newSecurePassword999') {
      console.log('✅ Success: Password successfully updated in DB.');
    } else {
      throw new Error('❌ Failure: Password in database not updated.');
    }

    // Verify all active sessions were purged in Redis
    activeSessions = await getActiveSessions(user.id);
    if (activeSessions.length === 0) {
      console.log('✅ Success: Password reset successfully purged all active user sessions (force logout everywhere).');
    } else {
      throw new Error('❌ Failure: Active sessions were not wiped from Redis.');
    }

    console.log('\n🌟 All JWT, rotation, and recovery tests passed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await db.destroy();
    if (redisClient.isOpen) {
      await redisClient.disconnect();
    }
  }
};

runTests();
