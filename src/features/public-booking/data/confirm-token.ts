import { createHash, randomBytes } from 'node:crypto';

/** 256 random bits, safe in a URL. Only the hash is stored, so a database leak confirms nothing. */
export function newConfirmToken() {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: hashConfirmToken(token) };
}

export function hashConfirmToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export const confirmTokenPattern = /^[A-Za-z0-9_-]{43}$/;
