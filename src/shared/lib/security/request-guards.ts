import { PHOTO_MAX_BYTES, PHOTO_UPLOAD_PATH } from '../images/limits';

export const MAX_BODY_BYTES = 16 * 1024;

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export type GuardFailure = { status: 403 | 411 | 413; reason: string };

/**
 * Next.js skips its server action origin check when there is no Origin header,
 * so every state-changing request must come from our own origin.
 */
export function checkOrigin(request: Request): GuardFailure | null {
  if (SAFE_METHODS.has(request.method)) return null;
  const origin = request.headers.get('origin');
  if (origin && origin === new URL(request.url).origin) return null;
  return { status: 403, reason: 'cross-origin request' };
}

export function checkBodySize(request: Request): GuardFailure | null {
  if (SAFE_METHODS.has(request.method)) return null;
  const length = request.headers.get('content-length');
  if (length === null) return { status: 411, reason: 'missing content length' };
  const photo = request.method === 'PUT' && PHOTO_UPLOAD_PATH.test(new URL(request.url).pathname);
  if (Number(length) > (photo ? PHOTO_MAX_BYTES : MAX_BODY_BYTES)) {
    return { status: 413, reason: 'body too large' };
  }
  return null;
}
