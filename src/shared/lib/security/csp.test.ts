import { describe, expect, test } from 'vitest';

import { buildCsp, createNonce } from './csp';

const directive = (csp: string, name: string) =>
  csp.split('; ').find((part) => part.startsWith(`${name} `));

describe('buildCsp', () => {
  test('allows only scripts carrying the nonce', () => {
    const script = directive(buildCsp('abc', false), 'script-src');
    expect(script).toContain("'nonce-abc'");
    expect(script).not.toContain('unsafe-inline');
    expect(script).not.toContain('unsafe-eval');
  });

  test('blocks framing, plugins and foreign form targets', () => {
    const csp = buildCsp('abc', false);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self'");
  });

  test('allows eval only in development', () => {
    expect(directive(buildCsp('abc', true), 'script-src')).toContain("'unsafe-eval'");
  });
});

test('createNonce is different every time', () => {
  expect(createNonce()).not.toBe(createNonce());
});
