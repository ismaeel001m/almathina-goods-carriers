import rateLimit from 'express-rate-limit';

function limiter(limit: number, windowMs: number) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        error: {
          code: 'rate_limited',
          message: 'Too many requests. Please call us on 97900 51777.',
        },
      });
    },
  });
}

export const estimateLimiter = limiter(20, 60_000);
export const quoteLimiter = limiter(10, 60_000);
export const trackLimiter = limiter(30, 60_000);
export const reviewLimiter = limiter(10, 60_000);
export const paymentLimiter = limiter(20, 60_000);
export const adminLimiter = limiter(120, 60_000);
export const authLimiter = limiter(10, 60_000);
