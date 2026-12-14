import { describe, expect, it } from 'vitest';

import { appUrl, bookingPageUrl } from './app-url';

describe('appUrl', () => {
  it('uses the configured address without a trailing slash', () => {
    expect(appUrl({ NEXT_PUBLIC_APP_URL: 'https://adnexium.example/' })).toBe(
      'https://adnexium.example',
    );
  });

  it('falls back to the Vercel production address', () => {
    expect(
      appUrl({
        VERCEL_PROJECT_PRODUCTION_URL: 'ai-booking-crm.vercel.app',
        NODE_ENV: 'production',
      }),
    ).toBe('https://ai-booking-crm.vercel.app');
  });

  it('uses localhost only in development', () => {
    expect(appUrl({ NODE_ENV: 'development' })).toBe('http://localhost:3000');
  });

  it('refuses to build links in production with no address', () => {
    expect(() => appUrl({ NODE_ENV: 'production' })).toThrow(/NEXT_PUBLIC_APP_URL/);
  });

  it('rejects an address that is not a URL', () => {
    expect(() => appUrl({ NEXT_PUBLIC_APP_URL: 'adnexium' })).toThrow();
  });
});

describe('bookingPageUrl', () => {
  it('builds the full public booking address', () => {
    expect(bookingPageUrl('fsd-dentals', { NEXT_PUBLIC_APP_URL: 'https://adnexium.example' })).toBe(
      'https://adnexium.example/book/fsd-dentals',
    );
  });
});
