import type { AttemptCounter } from '@/shared/lib/security/attempt-counter';
import type { SecurityEvent } from '@/shared/lib/security/security-events';

/** Attackers rotate IPs, so failures are limited per account as well as per IP. */
export const SIGN_IN_LIMITS = {
  perIp: { max: 5, windowSeconds: 15 * 60 },
  perAccount: { max: 10, windowSeconds: 60 * 60 },
} as const;

export type SignInInput = { email: string; password: string; ipHash: string; emailHash: string };

export type SignInDeps = {
  counter: AttemptCounter;
  authenticate: (email: string, password: string) => Promise<'ok' | 'invalid'>;
  logEvent: (event: SecurityEvent) => Promise<void>;
  /** Tells the account holder their sign-in is paused; sent once, as the lock starts. */
  alertLocked: (email: string) => Promise<void>;
};

export type SignInResult = { ok: true } | { ok: false; reason: 'invalid' | 'locked' };

export async function signIn(input: SignInInput, deps: SignInDeps): Promise<SignInResult> {
  const ipKey = `sign-in:ip:${input.ipHash}`;
  const accountKey = `sign-in:account:${input.emailHash}`;
  const detail = { emailHash: input.emailHash };

  const [ipFailures, accountFailures] = await Promise.all([
    deps.counter.count(ipKey),
    deps.counter.count(accountKey),
  ]);
  if (ipFailures >= SIGN_IN_LIMITS.perIp.max || accountFailures >= SIGN_IN_LIMITS.perAccount.max) {
    await deps.logEvent({ type: 'sign_in_blocked', ipHash: input.ipHash, detail });
    return { ok: false, reason: 'locked' };
  }

  if ((await deps.authenticate(input.email, input.password)) === 'ok') return { ok: true };

  const [, failures] = await Promise.all([
    deps.counter.increment(ipKey, SIGN_IN_LIMITS.perIp.windowSeconds),
    deps.counter.increment(accountKey, SIGN_IN_LIMITS.perAccount.windowSeconds),
    deps.logEvent({ type: 'sign_in_failed', ipHash: input.ipHash, detail }),
  ]);
  // Exactly at the limit, so a locked account is reported once, not on every later try.
  if (failures === SIGN_IN_LIMITS.perAccount.max) {
    await Promise.all([
      deps.logEvent({ type: 'account_locked', ipHash: input.ipHash, detail }),
      deps.alertLocked(input.email),
    ]);
  }
  return { ok: false, reason: 'invalid' };
}
