import { findFreeSlots } from '@/features/availability';
import { getDb } from '@/shared/lib/db/db';
import { clockTime, minuteOfDay, zonedTime } from '@/shared/lib/time/zoned';

import { loadService } from '../data/booking-options';
import { confirmByTokenHash } from '../data/confirm-pending';
import { loadDaySchedule } from '../data/day-schedule';
import { createBookingRepo } from '../data/drizzle-booking-repo';
import { createPublicBooking } from '../use-cases/create-booking';

/*
 * The public booking page has no signed-in member, so these run as the server and every
 * query is scoped to the practice the page belongs to. Callers validate input first.
 */

/** Free start times on one day for a treatment, per clinician. */
export async function publicFreeTimes(workspaceId: string, serviceId: string, date: string) {
  return getDb().transaction(async (tx) => {
    const [service, schedule] = await Promise.all([
      loadService(tx, workspaceId, serviceId),
      loadDaySchedule(tx, workspaceId, date, 1),
    ]);
    if (!service || !schedule) return [];
    return findFreeSlots(schedule, service, date, new Date()).map((slot) => ({
      staffId: slot.staffId,
      time: clockTime(minuteOfDay(slot.startsAt, schedule.timeZone)),
    }));
  });
}

type PendingRequest = {
  customerId: string;
  serviceId: string;
  staffId: string;
  date: string;
  time: string;
  timeZone: string;
  idempotencyKey: string;
  confirmTokenHash: string;
};

/** Holds the slot as pending; the same booking rules as staff bookings apply. */
export async function holdPublicBooking(workspaceId: string, request: PendingRequest) {
  return getDb().transaction((tx) =>
    createPublicBooking(
      createBookingRepo(tx, workspaceId),
      { ...request, startsAt: zonedTime(request.date, request.time, request.timeZone) },
      new Date(),
    ),
  );
}

export async function confirmPublicBooking(tokenHash: string) {
  return getDb().transaction((tx) => confirmByTokenHash(tx, tokenHash, new Date()));
}
