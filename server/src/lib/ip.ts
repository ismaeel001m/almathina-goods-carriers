import { createHash } from 'node:crypto';

/**
 * The declaration record stores a salted hash of the client address, never the
 * address itself. Enough to show the same client accepted these terms, without
 * keeping personal data that is not needed.
 */
export function ipHash(ip: string): string {
  const salt = process.env.IP_HASH_SALT?.trim() || 'almathina-local-dev';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32);
}
