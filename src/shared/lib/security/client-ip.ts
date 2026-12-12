/**
 * Our host (Vercel) overwrites these headers with the real client address,
 * so they can be trusted there. Behind another proxy, revisit this.
 */
export function getClientIp(headers: Headers): string {
  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || 'unknown';
}
