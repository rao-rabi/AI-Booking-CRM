import type { BrowserOptions, NodeOptions } from '@sentry/nextjs';

import { scrubEvent } from './scrub';

// Sentry collects bodies, query data and local variables by default; any of them can hold
// patient details, so every category is switched off and only the stack trace is sent.
const NO_PERSONAL_DATA = {
  userInfo: false,
  cookies: false,
  httpHeaders: { allow: ['user-agent', 'referer'] },
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
} satisfies NonNullable<NodeOptions['dataCollection']>;

/**
 * Shared Sentry settings. Without NEXT_PUBLIC_SENTRY_DSN nothing is sent at all.
 * No session replay and no personal data: screens show patient records.
 */
export function sentryOptions(): BrowserOptions & NodeOptions {
  return {
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
    environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
    dataCollection: NO_PERSONAL_DATA,
    tracesSampleRate: 0.1,
    beforeSend: scrubEvent,
    beforeSendTransaction: (transaction) => {
      if (transaction.request?.url) transaction.request.url = transaction.request.url.split('?')[0];
      return transaction;
    },
  };
}

/** The DSN's host, for the CSP's connect-src; null when Sentry is off. */
export function sentryOrigin(dsn = process.env.NEXT_PUBLIC_SENTRY_DSN): string | null {
  if (!dsn) return null;
  try {
    return new URL(dsn).origin;
  } catch {
    return null;
  }
}
