import { checkSlot } from '@/features/availability';
import { addMinutes, localDate } from '@/shared/lib/time/zoned';

import type { BookingRepo, BookingResult } from '../data/booking-repo';

type Planned = { staffId: string; serviceId: string; startsAt: Date; excludeBookingId?: string };

export type PlannedSlot = { ok: true; endsAt: Date } | Extract<BookingResult, { ok: false }>;

/** Works out when the booking would end and whether that time is free. */
export async function planSlot(
  repo: BookingRepo,
  planned: Planned,
  now: Date,
): Promise<PlannedSlot> {
  const loaded = await repo.loadSchedule({
    staffId: planned.staffId,
    serviceId: planned.serviceId,
    around: planned.startsAt,
    excludeBookingId: planned.excludeBookingId,
  });
  if (!loaded) return { ok: false, reason: 'not_found' };

  const endsAt = addMinutes(planned.startsAt, loaded.service.durationMin);
  const slot = { staffId: planned.staffId, startsAt: planned.startsAt, endsAt };
  const date = localDate(planned.startsAt, loaded.schedule.timeZone);
  const check = checkSlot(loaded.schedule, loaded.service, slot, date, now);
  return check === 'ok' ? { ok: true, endsAt } : { ok: false, reason: check };
}
