import type { EmailResult } from '@/shared/lib/email/send-email';

import type { BookingRequest } from '../data/request-schema';

/** Per phone and per email, so rotating IP addresses does not help. */
const DAILY_REQUESTS = 3;
/** Unconfirmed bookings one patient may hold at once. */
const MAX_PENDING = 2;

type HoldResult = { ok: true } | { ok: false; reason: string };

export type RequestDeps = {
  verifyHuman: (token: string) => Promise<boolean>;
  /** Requests so far today for a phone or email (already hashed by the caller). */
  requestsToday: (contact: 'phone' | 'email') => Promise<number>;
  countRequest: () => Promise<void>;
  findOrCreatePatient: () => Promise<string>;
  pendingHolds: (customerId: string) => Promise<number>;
  hold: (customerId: string, tokenHash: string) => Promise<HoldResult>;
  newToken: () => { token: string; hash: string };
  sendConfirmation: (token: string) => Promise<EmailResult>;
  logBlocked: (reason: 'bot' | 'limited') => Promise<void>;
};

export type RequestResult =
  | { ok: true; email: EmailResult; token: string | null }
  | { ok: false; reason: 'bot' | 'limited' | 'too_many_pending' | 'unavailable' };

/**
 * A patient asks for a time on the public page. The slot is held as pending and a
 * confirmation link is emailed; only that link confirms it.
 */
export async function requestBooking(
  request: Pick<BookingRequest, 'website' | 'turnstileToken'>,
  deps: RequestDeps,
): Promise<RequestResult> {
  // Answer a filled honeypot as if it worked, so the bot learns nothing.
  if (request.website) return { ok: true, email: { sent: true }, token: null };

  if (!(await deps.verifyHuman(request.turnstileToken))) {
    await deps.logBlocked('bot');
    return { ok: false, reason: 'bot' };
  }
  const [byPhone, byEmail] = await Promise.all([
    deps.requestsToday('phone'),
    deps.requestsToday('email'),
  ]);
  if (Math.max(byPhone, byEmail) >= DAILY_REQUESTS) {
    await deps.logBlocked('limited');
    return { ok: false, reason: 'limited' };
  }

  const customerId = await deps.findOrCreatePatient();
  if ((await deps.pendingHolds(customerId)) >= MAX_PENDING) {
    return { ok: false, reason: 'too_many_pending' };
  }
  const { token, hash } = deps.newToken();
  const held = await deps.hold(customerId, hash);
  await deps.countRequest();
  if (!held.ok) return { ok: false, reason: 'unavailable' };

  return { ok: true, email: await deps.sendConfirmation(token), token };
}
