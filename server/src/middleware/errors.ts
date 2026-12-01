import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { env } from '../env.js';

export class AppError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ error: { code: 'not_found', message: 'No such route.' } });
};

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }
  const requestId = randomUUID();
  if (error instanceof AppError) {
    res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        details: error.details ?? null,
        requestId,
      },
    });
    return;
  }
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(`[${requestId}] ${req.method} ${req.originalUrl}:`, message);
  res.status(500).json({
    error: {
      code: 'server_error',
      message: 'Something went wrong on our side. Please call us instead.',
      requestId,
    },
  });
  if (!env.isProd) {
    console.error(error);
  }
}
