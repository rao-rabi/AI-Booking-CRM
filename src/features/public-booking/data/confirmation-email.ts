import type { Email } from '@/shared/lib/email/send-email';
import { appUrl } from '@/shared/lib/url/app-url';
import { ukDate } from '@/shared/lib/time/format';

import type { PublicPractice } from './public-practice-repo';
import type { BookingRequest } from './request-schema';

/** A service message, so no marketing consent is needed; it says how to stop messages. */
export function confirmationEmail(
  practice: PublicPractice,
  request: BookingRequest,
  token: string,
): Email {
  const treatment = practice.treatments.find((item) => item.id === request.serviceId);
  const clinician = practice.clinicians.find((item) => item.id === request.staffId);
  const link = `${appUrl()}/book/confirm?token=${token}`;
  return {
    to: request.email,
    subject: `Confirm your appointment at ${practice.name}`,
    text: [
      `Hello ${request.name},`,
      '',
      `Please confirm your ${treatment?.name ?? 'appointment'} with ${clinician?.name ?? 'us'} on ${ukDate(request.date)} at ${request.time}:`,
      link,
      '',
      'We hold the time for 15 minutes. If you did not ask for this, ignore this email and the time is released.',
      '',
      `${practice.name}`,
      'To stop non-essential messages from us, reply to this email with STOP.',
    ].join('\n'),
  };
}
