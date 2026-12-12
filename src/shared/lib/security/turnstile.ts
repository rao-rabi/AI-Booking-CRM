import { z } from 'zod';

// Cloudflare's published test keys: they always pass, so the flow works before set-up.
const TEST_SITE_KEY = '1x00000000000000000000AA';
const TEST_SECRET = '1x0000000000000000000000000000000AA';
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const isProduction = () => process.env.NODE_ENV === 'production';

/** The public key the widget needs; the test key outside production. */
export function turnstileSiteKey(): string {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (key) return key;
  if (isProduction()) throw new Error('NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set.');
  return TEST_SITE_KEY;
}

function secret(): string {
  const key = process.env.TURNSTILE_SECRET_KEY;
  if (key) return key;
  // Refusing to run unprotected in production is safer than quietly skipping the check.
  if (isProduction()) throw new Error('TURNSTILE_SECRET_KEY is not set.');
  return TEST_SECRET;
}

const verdictSchema = z.object({ success: z.boolean() });

/** True only when Cloudflare confirms the token; any failure to check counts as a no. */
export async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
  const body = new URLSearchParams({ secret: secret(), response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const response = await fetch(VERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(5000),
    });
    const verdict = verdictSchema.safeParse(await response.json());
    return verdict.success && verdict.data.success;
  } catch {
    // Network trouble must not let a bot through.
    return false;
  }
}
