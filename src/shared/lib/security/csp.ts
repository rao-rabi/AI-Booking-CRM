const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com';

export function createNonce(): string {
  return Buffer.from(crypto.randomUUID()).toString('base64');
}

/**
 * Scripts run only with this request's nonce: no 'unsafe-inline' for scripts.
 * Style attributes are allowed because drag and drop positions items with them.
 */
export function buildCsp(nonce: string, isDev: boolean, reportTo: string | null = null): string {
  return [
    "default-src 'self'",
    // Cloudflare Turnstile, the bot check on the public booking page, runs in a frame.
    `frame-src ${TURNSTILE_ORIGIN}`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    // Error reports go straight to Sentry when it is switched on.
    `connect-src 'self'${reportTo ? ` ${reportTo}` : ''}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}
