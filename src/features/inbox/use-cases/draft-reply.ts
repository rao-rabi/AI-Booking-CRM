import { formatDate } from '@/shared/lib/time/format';

import type { Intent, Proposal } from '../data/proposal-schema';

type Booking = NonNullable<Proposal['booking']>;

const longDate = (date: string) =>
  formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' });

/**
 * Replies come from templates, never from the model: no tokens spent, and no chance of the
 * AI promising a time that was not checked.
 */
export function draftReply(intent: Intent, booking: Booking | null, practice: string): string {
  if (booking) {
    return `Thank you for your message. We have booked your ${booking.serviceName.toLowerCase()} with ${booking.staffName} on ${longDate(booking.date)} at ${booking.time}. If that time does not suit, just reply and we will find another. ${practice}`;
  }
  if (intent === 'book') {
    return `Thank you for your message. We could not find a free time that matches, so a member of the team will be in touch shortly with some options. ${practice}`;
  }
  return `Thank you for your message. A member of the team will get back to you shortly. ${practice}`;
}
