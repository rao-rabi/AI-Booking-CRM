type UrlEnv = Partial<
  Record<'NEXT_PUBLIC_APP_URL' | 'VERCEL_PROJECT_PRODUCTION_URL' | 'NODE_ENV', string>
>;

/**
 * Where links in emails point. Always absolute: a link without a host makes Supabase
 * fall back to its own Site URL, which once sent people to localhost.
 */
export function appUrl(env: UrlEnv = process.env): string {
  if (env.NEXT_PUBLIC_APP_URL) return new URL(env.NEXT_PUBLIC_APP_URL).origin;
  // Vercel sets this on every deployment, so links stay right before anyone configures one.
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (env.NODE_ENV !== 'production') return 'http://localhost:3000';
  throw new Error('NEXT_PUBLIC_APP_URL is not set, so email links would go nowhere.');
}
