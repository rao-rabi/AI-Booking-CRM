'use server';

import { publicFreeTimes } from '@/features/bookings';

import { loadPublicPractice } from '../data/public-practice-repo';
import { freeTimesSchema } from '../data/request-schema';

type Result = { ok: true; times: { staffId: string; time: string }[] } | { ok: false };

/** Free times on one day for a treatment. Read-only and public, so it reveals no names. */
export async function freeTimesAction(raw: unknown): Promise<Result> {
  const parsed = freeTimesSchema.safeParse(raw);
  if (!parsed.success) return { ok: false };
  const practice = await loadPublicPractice(parsed.data.slug);
  if (!practice) return { ok: false };
  return {
    ok: true,
    times: await publicFreeTimes(practice.id, parsed.data.serviceId, parsed.data.date),
  };
}
