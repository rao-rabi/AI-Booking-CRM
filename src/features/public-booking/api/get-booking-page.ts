import { turnstileSiteKey } from '@/shared/lib/security/turnstile';
import { localDate } from '@/shared/lib/time/zoned';

import { loadPublicPractice } from '../data/public-practice-repo';

/** Everything the public page renders with, or null for an unknown practice. */
export async function getBookingPage(slug: string) {
  const practice = await loadPublicPractice(slug);
  if (!practice) return null;
  return {
    slug,
    practice,
    today: localDate(new Date(), practice.timeZone),
    siteKey: turnstileSiteKey(),
  };
}
export type BookingPageData = NonNullable<Awaited<ReturnType<typeof getBookingPage>>>;
