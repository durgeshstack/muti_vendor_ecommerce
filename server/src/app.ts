import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import usersRoutes from './modules/users/users.routes';
import shopsRoutes from './modules/shops/shops.routes';
import brandsRoutes from './modules/brands/brands.routes';
import { errorHandler } from './middlewares/errorHandler';
import { ApiError } from './utils/ApiError';
import { env } from './config/env';

const app: Express = express();

// Standard middlewares
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman)
      if (!origin) return callback(null, true);

      // Match localhost (with any port and optional subdomains) or the platform root domain
      const rootDomain = env.PLATFORM_ROOT_DOMAIN || 'myplatform.com';
      const escapedRootDomain = rootDomain.replace(/\./g, '\\.');
      
      const originRegex = new RegExp(
        `^https?:\\/\\/(?:[a-zA-Z0-9-]+\\.)*(?:localhost|${escapedRootDomain})(?::\\d+)?$`
      );

      if (originRegex.test(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Feature routes mapping
app.use('/api/users', usersRoutes);
app.use('/api/v1/shops', shopsRoutes);
app.use('/api/v1/brands', brandsRoutes);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Fallback 404 handler for unmatched routes
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} not found`));
});

// Global error handling middleware
app.use(errorHandler);

export default app;
