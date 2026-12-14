import { createHash, randomBytes } from 'node:crypto';

/**
 * 256 random bits, safe in a URL, for links that prove something (confirm a booking, join a
 * practice). Only the hash is stored, so a database leak opens nothing.
 */
export function newLinkToken() {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: hashLinkToken(token) };
}

export function hashLinkToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export const linkTokenPattern = /^[A-Za-z0-9_-]{43}$/;
