import { describe, expect, test } from 'vitest';

import { lockedEmail } from './locked-email';

describe('locked account email', () => {
  test('goes to the account holder and says nobody got in', () => {
    const email = lockedEmail('amira@example.com');
    expect(email.to).toBe('amira@example.com');
    expect(email.text).toContain('nobody got in');
  });

  test('carries no password, IP or attempt details', () => {
    expect(lockedEmail('a@example.com').text).not.toMatch(/\b\d{1,3}(\.\d{1,3}){3}\b|password:/i);
  });
});
