import app from './app';
import { db } from './config/db';
import { connectRedis, redisClient } from './config/redis';
import { env } from './config/env';

const PORT = env.PORT;

const startServer = async () => {
  try {
    // 1. Verify DB Connection
    console.log('Verifying Database Connection...');
    await db.raw('SELECT 1');
    console.log('Database Connection Verified.');

    // 2. Connect to Redis
    console.log('Connecting to Redis...');
    await connectRedis();
    console.log('Redis Connection Verified.');

    // 3. Listen on Port
    const server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

    // Graceful Shutdown Handler
    const shutdown = async (signal: string) => {
      console.log(`Received ${signal}. Starting graceful shutdown...`);

      server.close(async () => {
        console.log('HTTP server closed.');

        try {
          // Close DB pool
          await db.destroy();
          console.log('Database connections closed.');

          // Close Redis client
          if (redisClient.isOpen) {
            await redisClient.disconnect();
            console.log('Redis connection closed.');
          }

          process.exit(0);
        } catch (error) {
          console.error('Error during graceful shutdown:', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
