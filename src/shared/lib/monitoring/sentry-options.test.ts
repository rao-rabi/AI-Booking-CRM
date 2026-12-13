import { afterEach, describe, expect, test, vi } from 'vitest';

import { sentryOptions, sentryOrigin } from './sentry-options';

afterEach(() => vi.unstubAllEnvs());

describe('sentryOptions', () => {
  test('sends nothing while no DSN is set', () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', '');
    expect(sentryOptions().enabled).toBe(false);
  });

  test('never collects bodies, cookies, user details or database values', () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', 'https://abc@o123.ingest.de.sentry.io/456');
    const options = sentryOptions();
    expect(options.enabled).toBe(true);
    expect(options.dataCollection).toMatchObject({
      userInfo: false,
      cookies: false,
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
      stackFrameVariables: false,
    });
  });
});

describe('sentryOrigin', () => {
  test('is the DSN host, so the CSP allows only that', () => {
    expect(sentryOrigin('https://abc@o123.ingest.de.sentry.io/456')).toBe(
      'https://o123.ingest.de.sentry.io',
    );
  });

  test('is null when Sentry is off or the DSN is malformed', () => {
    expect(sentryOrigin('')).toBeNull();
    expect(sentryOrigin('not a url')).toBeNull();
  });
});
