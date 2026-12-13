import { findFreeSlots, type Schedule } from '@/features/availability';
import { addDays, localDate } from '@/shared/lib/time/zoned';

import { CUSTOMERS, PRACTICE, SERVICES, SERVICES_BY_STAFF, STAFF } from '../data/practice';
import { demoWeekStart, type PlannedBooking } from './plan-week';

/** One check-up 7 to 10 months ago for each lapsed patient, so recall has people to call. */
export function planLapsed(now: Date): PlannedBooking[] {
  const monday = demoWeekStart(localDate(now, PRACTICE.timezone));
  const member = STAFF[0]!;
  const service = SERVICES.find((s) => s.id === SERVICES_BY_STAFF[member.id]![0])!;
  const schedule: Schedule = {
    ...PRACTICE,
    timeZone: PRACTICE.timezone,
    staff: [member],
    bookings: [],
  };
  return CUSTOMERS.filter((c) => c.lapsed).flatMap((patient, i) => {
    const date = addDays(monday, -7 * (30 + 5 * i) + i);
    const [slot] = findFreeSlots(schedule, service, date, new Date(0));
    if (!slot) return [];
    const status = 'completed' as const;
    return [
      {
        ...slot,
        bufferMin: service.bufferMin,
        serviceId: service.id,
        customerId: patient.id,
        status,
      },
    ];
  });
}

/** Turns the last visit of the FTA patients into a no-show, with nothing booked after it. */
export function withMissed(plan: PlannedBooking[], now: Date): PlannedBooking[] {
  const missed = new Set(CUSTOMERS.filter((c) => c.missedLast).map((c) => c.id));
  const kept = plan.filter((b) => !(missed.has(b.customerId) && b.endsAt > now));
  const latest = new Map<string, PlannedBooking>();
  for (const b of kept) {
    const known = latest.get(b.customerId);
    if (
      missed.has(b.customerId) &&
      b.status !== 'cancelled' &&
      (!known || b.startsAt > known.startsAt)
    )
      latest.set(b.customerId, b);
  }
  const lastVisits = new Set(latest.values());
  return kept.map((b) => (lastVisits.has(b) ? { ...b, status: 'no_show' as const } : b));
}

/** A few appointments ahead were cancelled, so the waiting list has slots to fill. */
export function withCancellations(plan: PlannedBooking[], now: Date): PlannedBooking[] {
  const ahead = plan
    .filter((b) => b.status === 'confirmed' && b.startsAt > now)
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  const cancelled = new Set([ahead[2], ahead[7], ahead[13]].filter(Boolean));
  return plan.map((b) => (cancelled.has(b) ? { ...b, status: 'cancelled' as const } : b));
}
