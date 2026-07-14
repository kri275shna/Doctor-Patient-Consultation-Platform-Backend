import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error';
import { logger } from '../config/logger';
import { env } from '../config/env';

export const errorMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Internal Server Error';

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    logger.warn(`Operational Error [${statusCode}]: ${message}`);
  } else {
    logger.error(`System Crash Error: ${err.message}`, { stack: err.stack });
    if (env.NODE_ENV !== 'production') {
      message = err.message;
    }
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
};
