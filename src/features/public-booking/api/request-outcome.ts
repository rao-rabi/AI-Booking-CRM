import type { RequestResult } from '../use-cases/request-booking';

export type RequestOutcome =
  { ok: true; emailSent: boolean; demoConfirmPath: string | null } | { ok: false; message: string };

export const MESSAGES = {
  phone: 'Enter a UK phone number, like 07700 900123.',
  invalid: 'Some details are missing or invalid. Please check and try again.',
  bot: "We couldn't check you're not a robot. Please try again.",
  limited: "You've made several requests today. Please call the practice to book.",
  too_many_pending:
    'You already have bookings waiting for confirmation. Please check your email first.',
  unavailable: 'Sorry, that time has just been taken. Please choose another.',
} as const;

const isProduction = () => process.env.NODE_ENV === 'production';

/**
 * Until email is set up, the demo shows the confirmation link on screen instead. Never in
 * production, where only the inbox owner may confirm.
 */
export function resultFor(result: RequestResult): RequestOutcome {
  if (!result.ok) return { ok: false, message: MESSAGES[result.reason] };
  const showLink =
    !result.email.sent && result.email.reason === 'not_configured' && !isProduction();
  return {
    ok: true,
    emailSent: result.email.sent,
    demoConfirmPath: showLink && result.token ? `/book/confirm?token=${result.token}` : null,
  };
}
