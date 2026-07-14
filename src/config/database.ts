import { PrismaClient } from '@prisma/client';
import { logger } from './logger';
import { env } from './env';

export const prisma = new PrismaClient({
  log: env.NODE_ENV === 'development' 
    ? [
        { emit: 'event', level: 'query' },
        { emit: 'stdout', level: 'info' },
        { emit: 'stdout', level: 'warn' },
        { emit: 'stdout', level: 'error' },
      ]
    : [{ emit: 'stdout', level: 'error' }],
});

if (env.NODE_ENV === 'development') {
  (prisma as any).$on('query', (e: any) => {
    logger.debug(`SQL Query: ${e.query} | Params: ${e.params} | Duration: ${e.duration}ms`);
  });
}
