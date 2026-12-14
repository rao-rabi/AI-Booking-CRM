'use server';

import { headers } from 'next/headers';

import { serverEnv } from '@/shared/lib/env';
import { getAttemptCounter } from '@/shared/lib/security/attempt-counter';
import { getClientIp } from '@/shared/lib/security/client-ip';
import { hashIdentifier } from '@/shared/lib/security/hash';
import { logSecurityEvent } from '@/shared/lib/security/security-events';
import { verifyTurnstile } from '@/shared/lib/security/turnstile';

import { practiceMessageSchema } from '../data/message-schema';
import { findOrCreatePatient } from '../data/public-patient-repo';
import { saveWebMessage } from '../data/public-message-repo';
import { loadPublicPractice } from '../data/public-practice-repo';
import { sendPracticeMessage } from '../use-cases/send-practice-message';
import { MESSAGES } from './request-outcome';

const DAY_SECONDS = 24 * 60 * 60;

export type MessageOutcome = { ok: true } | { ok: false; message: string };

const FAILURES = {
  bot: MESSAGES.bot,
  limited: "You've sent several messages today. Please call the practice instead.",
} as const;

/** The "Message the practice" form on the public booking page. */
export async function messagePracticeAction(raw: unknown): Promise<MessageOutcome> {
  const parsed = practiceMessageSchema.safeParse(raw);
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
    email: `message:email:${practice.id}:${hashIdentifier(request.email, salt)}`,
    ip: `message:ip:${practice.id}:${hashIdentifier(ip, salt)}`,
  };

  const result = await sendPracticeMessage(request, {
    verifyHuman: (token) => verifyTurnstile(token, ip),
    sentToday: async () => {
      const [byEmail, byIp] = await Promise.all([
        counter.count(keys.email),
        counter.count(keys.ip),
      ]);
      return { byEmail, byIp };
    },
    countMessage: async () => {
      await Promise.all([
        counter.increment(keys.email, DAY_SECONDS),
        counter.increment(keys.ip, DAY_SECONDS),
      ]);
    },
    findOrCreatePatient: () =>
      findOrCreatePatient(practice.id, {
        name: request.name,
        phone: request.phone,
        email: request.email,
      }),
    save: (customerId) => saveWebMessage(practice.id, customerId, request.body),
    logBlocked: (reason) =>
      logSecurityEvent({
        workspaceId: practice.id,
        type: reason === 'bot' ? 'bot_check_failed' : 'rate_limited',
        ipHash: hashIdentifier(ip, salt),
        detail: { route: 'practice_message', reason },
      }),
  });
  return result.ok ? result : { ok: false, message: FAILURES[result.reason] };
}
