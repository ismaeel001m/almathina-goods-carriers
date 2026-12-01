import type { RequestHandler } from 'express';
import { env } from '../env.js';
import { AppError } from './errors.js';

const MUTATIONS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Browser mutations must come from one of the allowed origins. Requests with no
 * Origin header are server-to-server or command line clients and are not
 * treated as cross-site.
 */
export const sameOrigin: RequestHandler = (req, _res, next) => {
  if (!MUTATIONS.has(req.method)) {
    next();
    return;
  }
  const origin = req.header('origin');
  if (!origin) {
    next();
    return;
  }
  if (env.corsOrigins.includes(origin)) {
    next();
    return;
  }
  next(new AppError(403, 'bad_origin', 'Request origin is not allowed.'));
};
