import { type NextRequest, NextResponse } from 'next/server';

import { serverEnv } from '@/shared/lib/env';
import { getAttemptCounter } from '@/shared/lib/security/attempt-counter';
import { getClientIp } from '@/shared/lib/security/client-ip';
import { sentryOrigin } from '@/shared/lib/monitoring/sentry-options';
import { buildCsp, createNonce } from '@/shared/lib/security/csp';
import { hashIdentifier } from '@/shared/lib/security/hash';
import { checkBodySize, checkOrigin } from '@/shared/lib/security/request-guards';
import { isOverRouteLimit } from '@/shared/lib/security/route-limits';
import { logSecurityEvent } from '@/shared/lib/security/security-events';
import { refreshSession } from '@/shared/lib/supabase/proxy-session';

export async function proxy(request: NextRequest) {
  const failure = checkOrigin(request) ?? checkBodySize(request);
  if (failure) return new NextResponse(null, { status: failure.status });

  const ipHash = hashIdentifier(getClientIp(request.headers), serverEnv().IP_HASH_SALT);
  if (await isOverRouteLimit(getAttemptCounter(), request, ipHash)) {
    await logSecurityEvent({
      type: 'rate_limited',
      ipHash,
      detail: { method: request.method, path: request.nextUrl.pathname },
    });
    return new NextResponse(null, { status: 429, headers: { 'Retry-After': '60' } });
  }

  const nonce = createNonce();
  const csp = buildCsp(nonce, process.env.NODE_ENV === 'development', sentryOrigin());
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  await refreshSession(request, response);
  return response;
}

export const config = {
  matcher: [
    {
      source: '/((?!_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
