import crypto from 'node:crypto';
import { env } from '../env.js';

/**
 * A small signed session token for the owner code sign in, used when Supabase
 * is not configured. It carries only the owner email and an expiry, signed with
 * SESSION_SECRET, so the server never stores sessions and cannot be forged.
 */
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const PREFIX = 'owner.';

function sign(data: string): string {
  return crypto.createHmac('sha256', env.sessionSecret).update(data).digest('base64url');
}

export function createOwnerToken(email: string): { token: string; expiresAt: string } | null {
  if (!env.sessionSecret) return null;
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS).toISOString();
  const payload = Buffer.from(JSON.stringify({ email: email.toLowerCase(), exp: expiresAt })).toString('base64url');
  const token = `${PREFIX}${payload}.${sign(payload)}`;
  return { token, expiresAt };
}

export function verifyOwnerToken(token: string): { email: string } | null {
  if (!env.sessionSecret || !token.startsWith(PREFIX)) return null;
  const rest = token.slice(PREFIX.length);
  const dot = rest.lastIndexOf('.');
  if (dot <= 0) return null;
  const payload = rest.slice(0, dot);
  const signature = rest.slice(dot + 1);
  const expected = sign(payload);
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: unknown;
      exp?: unknown;
    };
    const email = typeof parsed.email === 'string' ? parsed.email.toLowerCase() : '';
    const exp = typeof parsed.exp === 'string' ? Date.parse(parsed.exp) : NaN;
    if (!email || email !== env.ownerEmail) return null;
    if (!Number.isFinite(exp) || exp <= Date.now()) return null;
    return { email };
  } catch {
    return null;
  }
}

export function codeMatches(code: string): boolean {
  if (!env.ownerSignInCode || !code) return false;
  const a = Buffer.from(env.ownerSignInCode);
  const b = Buffer.from(code.trim());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
