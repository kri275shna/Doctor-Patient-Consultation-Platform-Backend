import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { logger } from '../config/logger';

export interface RequestWithId extends Request {
  id?: string;
  startTime?: [number, number];
}

export const logMiddleware = (req: RequestWithId, res: Response, next: NextFunction) => {
  req.id = crypto.randomUUID();
  req.startTime = process.hrtime();

  logger.info(`[HTTP Request] ${req.method} ${req.originalUrl} | ID: ${req.id}`);

  res.on('finish', () => {
    const diff = req.startTime ? process.hrtime(req.startTime) : [0, 0];
    const timeInMs = (diff[0] * 1e9 + diff[1]) / 1e6;
    logger.info(
      `[HTTP Response] ${req.method} ${req.originalUrl} | Status: ${res.statusCode} | Latency: ${timeInMs.toFixed(2)}ms | ID: ${req.id}`
    );
  });

  next();
};
