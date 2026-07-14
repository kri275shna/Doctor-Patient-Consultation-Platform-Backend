import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

export const signAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(
    { sub: payload.userId, email: payload.email, role: payload.role },
    env.JWT_SECRET,
    { expiresIn: '15m' }
  );
};

export const verifyAccessToken = (token: string): TokenPayload => {
  const decoded = jwt.verify(token, env.JWT_SECRET) as any;
  return {
    userId: decoded.sub,
    email: decoded.email,
    role: decoded.role,
  };
};

export const generateSecureToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};
