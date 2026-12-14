import { withSentryConfig } from '@sentry/nextjs/config';
import type { NextConfig } from 'next';

import { PHOTO_MAX_BYTES } from './src/shared/lib/images/limits';

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()',
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    serverActions: { bodySizeLimit: '16kb' },
    // Bodies past this are dropped silently. The proxy itself refuses anything over 16 KB
    // except a clinician photo upload (request-guards.ts), so this only lets that one through.
    proxyClientMaxBodySize: PHOTO_MAX_BYTES,
  },
  headers: async () => [{ source: '/:path*', headers: securityHeaders }],
};

// Source maps upload only when SENTRY_AUTH_TOKEN is set; org and project come from the environment.
export default withSentryConfig(nextConfig, {
  silent: !process.env.CI,
  telemetry: false,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
});
