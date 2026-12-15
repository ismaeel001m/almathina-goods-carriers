import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { env, usesSupabase } from '../env.js';
import { verifyOwnerToken } from '../lib/ownerSession.js';
import { AppError } from './errors.js';

export type Role = 'owner' | 'staff' | 'customer';

export interface Session {
  userId: string;
  email: string;
  role: Role;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      session?: Session;
    }
  }
}

const ROLES: Role[] = ['owner', 'staff', 'customer'];

let verifier: ReturnType<typeof createClient> | null = null;

function supabaseVerifier(): ReturnType<typeof createClient> {
  if (!verifier) {
    verifier = createClient(env.supabaseUrl, env.supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return verifier;
}

/**
 * Resolves the session. In production the Supabase access token is verified
 * against the auth server and the role is read from the profiles table, never
 * from the request. In local development DEV_OWNER gives the browser an owner
 * session so the console can be used without a Supabase project.
 */
export const attachSession: RequestHandler = async (req, _res, next) => {
  try {
    const header = req.header('authorization');
    const token = header?.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';

    // Owner code sign in: a signed token issued by /api/auth/owner.
    if (token.startsWith('owner.')) {
      const verified = verifyOwnerToken(token);
      if (verified) {
        req.session = {
          userId: 'owner-code',
          email: verified.email,
          role: 'owner',
        };
      }
    }

    if (!req.session && token && usesSupabase) {
      const client = supabaseVerifier();
      const { data, error } = await client.auth.getUser(token);
      if (!error && data.user) {
        const { data: profile } = await client
          .from('profiles')
          .select('role,email')
          .eq('id', data.user.id)
          .maybeSingle();
        const role = String((profile as { role?: string } | null)?.role ?? 'customer');
        const email = String((profile as { email?: string } | null)?.email ?? data.user.email ?? '');
        // A valid token is not enough. Only the configured owner address may act
        // as owner, so a stray account or a wrongly seeded profiles row cannot.
        const isOwnerAddress = email.trim().toLowerCase() === env.ownerEmail;
        req.session = {
          userId: data.user.id,
          email,
          role: isOwnerAddress && ROLES.includes(role as Role) ? (role as Role) : 'customer',
        };
      }
    }

    if (!req.session && env.devOwner) {
      req.session = {
        userId: 'local-owner',
        email: 'almathinatransportation@gmail.com',
        role: 'owner',
      };
    }

    if (req.session && env.devRoleSwitch) {
      const override = req.header('x-dev-role');
      if (override && ROLES.includes(override as Role)) {
        req.session = { ...req.session, role: override as Role };
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const requireAuth: RequestHandler = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.session) {
    next(new AppError(401, 'sign_in_required', 'Sign in to continue.'));
    return;
  }
  next();
};

export const requireOwner: RequestHandler = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.session) {
    next(new AppError(401, 'sign_in_required', 'Sign in to continue.'));
    return;
  }
  if (req.session.role !== 'owner') {
    next(new AppError(403, 'owner_only', 'This action belongs to the owner account.'));
    return;
  }
  next();
};
