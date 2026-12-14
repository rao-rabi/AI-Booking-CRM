import { describe, expect, test } from 'vitest';

import { PHOTO_MAX_BYTES } from '../images/limits';
import { checkBodySize, checkOrigin, MAX_BODY_BYTES } from './request-guards';

const post = (headers: Record<string, string>) =>
  new Request('https://stub.example/today', { method: 'POST', headers });

describe('checkOrigin', () => {
  test('allows reads from anywhere', () => {
    expect(checkOrigin(new Request('https://stub.example/today'))).toBeNull();
  });

  test('allows writes from our own origin', () => {
    expect(checkOrigin(post({ origin: 'https://stub.example' }))).toBeNull();
  });

  test.each([
    ['another site', { origin: 'https://evil.example' }],
    ['a look-alike subdomain', { origin: 'https://stub.example.evil.example' }],
    ['no Origin header', {}],
  ])('blocks writes from %s', (_case, headers) => {
    expect(checkOrigin(post(headers))?.status).toBe(403);
  });
});

describe('checkBodySize', () => {
  test('allows a body up to 16 KB', () => {
    expect(checkBodySize(post({ 'content-length': String(MAX_BODY_BYTES) }))).toBeNull();
  });

  test('rejects a larger body', () => {
    expect(checkBodySize(post({ 'content-length': String(MAX_BODY_BYTES + 1) }))?.status).toBe(413);
  });

  test('allows a clinician photo up to 300 KB on its upload route only', () => {
    const photo = (length: number, path = `/api/clinicians/${crypto.randomUUID()}/photo`) =>
      new Request(`https://stub.example${path}`, {
        method: 'PUT',
        headers: { 'content-length': String(length) },
      });
    expect(checkBodySize(photo(PHOTO_MAX_BYTES))).toBeNull();
    expect(checkBodySize(photo(PHOTO_MAX_BYTES + 1))?.status).toBe(413);
    expect(checkBodySize(photo(MAX_BODY_BYTES + 1, '/api/patients/search'))?.status).toBe(413);
  });

  test('rejects a write that does not declare its size', () => {
    expect(checkBodySize(post({}))?.status).toBe(411);
  });
});
