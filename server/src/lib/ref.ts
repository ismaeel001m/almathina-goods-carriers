import { randomBytes } from 'node:crypto';

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function bookingRef(prefix = 'ALT'): string {
  const bytes = randomBytes(6);
  let out = '';
  for (const byte of bytes) {
    out += ALPHABET[byte % ALPHABET.length];
  }
  return `${prefix}-${out}`;
}

export function id(prefix: string): string {
  return `${prefix}-${randomBytes(8).toString('hex')}`;
}
