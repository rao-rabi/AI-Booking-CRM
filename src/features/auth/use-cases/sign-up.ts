import type { AttemptCounter } from '@/shared/lib/security/attempt-counter';
import type { SecurityEvent } from '@/shared/lib/security/security-events';

/** Sign-ups are limited per IP and per email, so rotating either alone doesn't help. */
export const SIGN_UP_LIMITS = {
  perIp: { max: 5, windowSeconds: 60 * 60 },
  perEmail: { max: 3, windowSeconds: 24 * 60 * 60 },
} as const;

export type SignUpInput = {
  fullName: string;
  practiceName: string;
  email: string;
  password: string;
  honeypot: string;
  ipHash: string;
  emailHash: string;
};

export type NewAccount = { userId: string; signedIn: boolean };

export type SignUpDeps = {
  counter: AttemptCounter;
  passesBotCheck: () => Promise<boolean>;
  createAccount: (email: string, password: string) => Promise<NewAccount | 'exists' | 'weak'>;
  saveRequest: (request: {
    userId: string;
    fullName: string;
    practiceName: string;
    email: string;
  }) => Promise<void>;
  logEvent: (event: SecurityEvent) => Promise<void>;
};

/** 'pending' when signed in straight away; 'check-email' when the address must be confirmed. */
export type SignUpResult =
  { ok: true; next: 'pending' | 'check-email' } | { ok: false; reason: 'bot' | 'limited' | 'weak' };

/**
 * Creates the account and its request for a practice, which waits for Adnexium Dental CRM to approve it.
 * An email already in use gets the same answer as a new one, so the form can't be used
 * to find out who has an account.
 */
export async function signUp(input: SignUpInput, deps: SignUpDeps): Promise<SignUpResult> {
  const detail = { emailHash: input.emailHash };
  if (input.honeypot !== '') {
    await deps.logEvent({ type: 'bot_check_failed', ipHash: input.ipHash, detail });
    return { ok: true, next: 'check-email' };
  }

  const ipKey = `sign-up:ip:${input.ipHash}`;
  const emailKey = `sign-up:email:${input.emailHash}`;
  const [byIp, byEmail] = await Promise.all([
    deps.counter.count(ipKey),
    deps.counter.count(emailKey),
  ]);
  if (byIp >= SIGN_UP_LIMITS.perIp.max || byEmail >= SIGN_UP_LIMITS.perEmail.max) {
    await deps.logEvent({ type: 'rate_limited', ipHash: input.ipHash, detail });
    return { ok: false, reason: 'limited' };
  }
  await Promise.all([
    deps.counter.increment(ipKey, SIGN_UP_LIMITS.perIp.windowSeconds),
    deps.counter.increment(emailKey, SIGN_UP_LIMITS.perEmail.windowSeconds),
  ]);

  if (!(await deps.passesBotCheck())) {
    await deps.logEvent({ type: 'bot_check_failed', ipHash: input.ipHash, detail });
    return { ok: false, reason: 'bot' };
  }

  const account = await deps.createAccount(input.email, input.password);
  if (account === 'weak') return { ok: false, reason: 'weak' };
  if (account === 'exists') return { ok: true, next: 'check-email' };

  await deps.saveRequest({
    userId: account.userId,
    fullName: input.fullName,
    practiceName: input.practiceName,
    email: input.email,
  });
  return { ok: true, next: account.signedIn ? 'pending' : 'check-email' };
}
