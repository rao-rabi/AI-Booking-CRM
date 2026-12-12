import { describe, expect, test } from 'vitest';

import { getClientIp } from './client-ip';
import { hashIdentifier } from './hash';
import { safeRedirectPath } from './safe-redirect';

describe('getClientIp', () => {
  test('prefers the address set by the host', () => {
    expect(getClientIp(new Headers({ 'x-real-ip': '1.1.1.1', 'x-forwarded-for': '2.2.2.2' }))).toBe(
      '1.1.1.1',
    );
  });

  test('falls back to the first forwarded address', () => {
    expect(getClientIp(new Headers({ 'x-forwarded-for': '2.2.2.2, 10.0.0.1' }))).toBe('2.2.2.2');
  });

  test('reports unknown when there is no address', () => {
    expect(getClientIp(new Headers())).toBe('unknown');
  });
});

describe('hashIdentifier', () => {
  test('ignores case and spaces but depends on the salt', () => {
    expect(hashIdentifier(' Sam@Example.com', 's1')).toBe(hashIdentifier('sam@example.com', 's1'));
    expect(hashIdentifier('sam@example.com', 's1')).not.toBe(
      hashIdentifier('sam@example.com', 's2'),
    );
    expect(hashIdentifier('sam@example.com', 's1')).not.toContain('sam');
  });
});

describe('safeRedirectPath', () => {
  test('keeps a same-site path', () => {
    expect(safeRedirectPath('/people?q=sam')).toBe('/people?q=sam');
  });

  test.each([undefined, '', 'https://evil.example', '//evil.example', '/\\evil.example'])(
    'falls back to /dashboard for %j',
    (next) => {
      expect(safeRedirectPath(next)).toBe('/dashboard');
    },
  );
});
