import type { ErrorEvent } from '@sentry/nextjs';
import { describe, expect, test } from 'vitest';

import { scrubEvent } from './scrub';

const event = (): ErrorEvent => ({
  type: undefined,
  request: {
    method: 'POST',
    url: 'https://app.example/patients?q=Sarah%20Mitchell',
    data: '{"phone":"07700900101"}',
    cookies: { session: 'secret-token' },
    headers: { cookie: 'session=secret', 'user-agent': 'Chrome', authorization: 'Bearer x' },
  },
  user: { id: 'u1', email: 'owner@practice.co.uk', ip_address: '203.0.113.9' },
  breadcrumbs: [
    { category: 'console', message: 'patient Sarah Mitchell' },
    { category: 'fetch', message: 'GET', data: { url: '/api/patients/search?q=sarah' } },
  ],
});

describe('scrubbing error reports', () => {
  test('drops bodies, cookies, secrets and query strings', () => {
    const scrubbed = scrubEvent(event());
    expect(scrubbed.request).toEqual({
      method: 'POST',
      url: 'https://app.example/patients',
      headers: { 'user-agent': 'Chrome' },
    });
    expect(JSON.stringify(scrubbed)).not.toMatch(/Sarah|sarah|07700|secret|owner@|203\.0/);
  });

  test('keeps the breadcrumb trail without console text or search terms', () => {
    expect(scrubEvent(event()).breadcrumbs).toEqual([
      { category: 'fetch', message: undefined, data: { url: '/api/patients/search' } },
    ]);
  });
});
