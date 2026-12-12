import { createHmac } from 'node:crypto';

/** Keyed hash for IPs and emails we must count or log but never store in the clear. */
export function hashIdentifier(value: string, salt: string): string {
  return createHmac('sha256', salt).update(value.trim().toLowerCase()).digest('hex');
}
