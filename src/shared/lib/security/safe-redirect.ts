const FALLBACK = '/dashboard';

/** Only same-site paths, so a crafted ?next= cannot send users to another site. */
export function safeRedirectPath(next: string | null | undefined): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) {
    return FALLBACK;
  }
  return next;
}
