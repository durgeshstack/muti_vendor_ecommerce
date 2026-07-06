import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string({ required_error: 'DATABASE_URL is required' }).url('DATABASE_URL must be a valid URL'),
  REDIS_URL: z.string({ required_error: 'REDIS_URL is required' }).url('REDIS_URL must be a valid URL'),
  PLATFORM_ROOT_DOMAIN: z.string().default('myplatform.com'),
  JWT_ACCESS_SECRET: z.string().default('access_secret_12345'),
  JWT_REFRESH_SECRET: z.string().default('refresh_secret_12345'),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  FIREBASE_PROJECT_ID: z.string().optional(),
  FIREBASE_CLIENT_EMAIL: z.string().optional(),
  FIREBASE_PRIVATE_KEY: z.string().optional(),
  FIREBASE_STORAGE_BUCKET: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  throw new Error('Invalid environment variables configuration.');
}

export const env = parsed.data;
export type EnvConfig = z.infer<typeof envSchema>;
