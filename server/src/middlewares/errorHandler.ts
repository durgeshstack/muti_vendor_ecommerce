import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/sendResponse';

import { env } from '../config/env';

export const errorHandler = (
  err: Error | ApiError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[Error] ${statusCode} - ${message}`, err.stack);

  sendResponse(res, {
    statusCode,
    success: false,
    message,
    data: env.NODE_ENV === 'development' ? { stack: err.stack } : undefined,
  });
};
