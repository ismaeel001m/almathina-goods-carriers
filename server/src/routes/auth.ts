import { Router } from 'express';
import { z } from 'zod';
import { env, ownerCodeLogin } from '../env.js';
import { asyncHandler, AppError } from '../middleware/errors.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { codeMatches, createOwnerToken } from '../lib/ownerSession.js';

export const authRouter = Router();

const ownerSignInSchema = z.object({
  email: z.string().trim().email().max(120),
  code: z.string().trim().min(1).max(200),
});

/**
 * Owner sign in with the owner email and OWNER_SIGN_IN_CODE. Only OWNER_EMAIL
 * is accepted, and the code is compared in constant time. The reply is a signed
 * token the browser sends as a bearer token, the same way it sends a Supabase one.
 */
authRouter.post(
  '/auth/owner',
  authLimiter,
  asyncHandler(async (req, res) => {
    if (!ownerCodeLogin) {
      throw new AppError(
        503,
        'owner_login_not_configured',
        'Owner code sign in is not set up on the server. Set OWNER_SIGN_IN_CODE and SESSION_SECRET.',
      );
    }
    const parsed = ownerSignInSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_login', 'Enter the owner email and access code.');
    }
    const email = parsed.data.email.toLowerCase();
    if (email !== env.ownerEmail || !codeMatches(parsed.data.code)) {
      throw new AppError(401, 'invalid_credentials', 'Wrong owner email or access code.');
    }
    const issued = createOwnerToken(email);
    if (!issued) throw new AppError(500, 'session_not_configured', 'SESSION_SECRET is not set on the server.');
    res.set('Cache-Control', 'no-store');
    res.json({ token: issued.token, email, role: 'owner', expiresAt: issued.expiresAt });
  }),
);
