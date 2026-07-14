import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { verifyAccessToken } from '../utils/jwt.utils';
import { UnauthorizedError, ForbiddenError } from '../utils/app-error';
import { CONSTANTS } from '../constants';

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError(CONSTANTS.ERRORS.UNAUTHORIZED);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role as Role,
    };

    next();
  } catch (error) {
    next(new UnauthorizedError(CONSTANTS.ERRORS.UNAUTHORIZED));
  }
};

export const requireRole = (roles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError(CONSTANTS.ERRORS.UNAUTHORIZED));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError(CONSTANTS.ERRORS.FORBIDDEN));
    }

    next();
  };
};
