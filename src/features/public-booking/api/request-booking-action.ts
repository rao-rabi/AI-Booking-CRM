'use server';

import { headers } from 'next/headers';

import { holdPublicBooking } from '@/features/bookings';
import { sendEmail } from '@/shared/lib/email/send-email';
import { serverEnv } from '@/shared/lib/env';
import { getAttemptCounter } from '@/shared/lib/security/attempt-counter';
import { getClientIp } from '@/shared/lib/security/client-ip';
import { hashIdentifier } from '@/shared/lib/security/hash';
import { logSecurityEvent } from '@/shared/lib/security/security-events';
import { newLinkToken } from '@/shared/lib/security/link-token';
import { verifyTurnstile } from '@/shared/lib/security/turnstile';
import { addMinutes } from '@/shared/lib/time/zoned';

import { confirmationEmail } from '../data/confirmation-email';
import { countPendingHolds, findOrCreatePatient } from '../data/public-patient-repo';
import { loadPublicPractice } from '../data/public-practice-repo';
import { bookingRequestSchema } from '../data/request-schema';
import { requestBooking } from '../use-cases/request-booking';
import { MESSAGES, resultFor, type RequestOutcome } from './request-outcome';

const DAY_SECONDS = 24 * 60 * 60;
const HOLD_MINUTES = 15;

/** The public booking form. Every rule in requestBooking runs before anything is held. */
export async function requestBookingAction(raw: unknown): Promise<RequestOutcome> {
  const parsed = bookingRequestSchema.safeParse(raw);
  if (!parsed.success) {
    const badPhone = parsed.error.issues.some((issue) => issue.path[0] === 'phone');
    return { ok: false, message: badPhone ? MESSAGES.phone : MESSAGES.invalid };
  }
  const request = parsed.data;
  const practice = await loadPublicPractice(request.slug);
  if (!practice) return { ok: false, message: MESSAGES.invalid };

  const salt = serverEnv().IP_HASH_SALT;
  const ip = getClientIp(await headers());
  const counter = getAttemptCounter();
  const keys = {
    phone: `book:phone:${practice.id}:${hashIdentifier(request.phone, salt)}`,
    email: `book:email:${practice.id}:${hashIdentifier(request.email, salt)}`,
  };
  const details = { name: request.name, phone: request.phone, email: request.email };

  const result = await requestBooking(request, {
    verifyHuman: (token) => verifyTurnstile(token, ip),
    requestsToday: (contact) => counter.count(keys[contact]),
    countRequest: async () => {
      await Promise.all([
        counter.increment(keys.phone, DAY_SECONDS),
        counter.increment(keys.email, DAY_SECONDS),
      ]);
    },
    findOrCreatePatient: () => findOrCreatePatient(practice.id, details),
    pendingHolds: (customerId) =>
      countPendingHolds(practice.id, customerId, addMinutes(new Date(), -HOLD_MINUTES)),
    hold: (customerId, confirmTokenHash) =>
      holdPublicBooking(practice.id, {
        ...request,
        customerId,
        confirmTokenHash,
        timeZone: practice.timeZone,
      }),
    newToken: newLinkToken,
    sendConfirmation: (token) => sendEmail(confirmationEmail(practice, request, token)),
    logBlocked: (reason) =>
      logSecurityEvent({
        workspaceId: practice.id,
        type: reason === 'bot' ? 'bot_check_failed' : 'rate_limited',
        ipHash: hashIdentifier(ip, salt),
        detail: { route: 'public_booking', reason },
      }),
  });
  return resultFor(result);
}
