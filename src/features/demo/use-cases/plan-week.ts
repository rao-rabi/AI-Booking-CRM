import { findFreeSlots, type BusyBooking, type Schedule } from '@/features/availability';
import { addDays, localDate, weekdayOf } from '@/shared/lib/time/zoned';

import { CUSTOMERS, PRACTICE, SERVICES, SERVICES_BY_STAFF, STAFF } from '../data/practice';

export type PlannedBooking = BusyBooking & {
  customerId: string;
  serviceId: string;
  status: 'confirmed' | 'completed' | 'no_show';
};

const BOOKINGS_PER_DAY = [2, 3, 3, 4];

/** Small seeded generator, so every reset produces the same believable week. */
function random(seed: number) {
  let state = seed;
  return (max: number) => {
    // mulberry32: stays within 32-bit integers, unlike a naive multiply.
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % max;
  };
}

/** This week's Monday, or next week's at the weekend, so the demo always has days ahead. */
function demoWeekStart(date: string): string {
  const offset = (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).indexOf(
    weekdayOf(date),
  );
  return addDays(date, offset >= 5 ? 7 - offset : -offset);
}

/** About 40 bookings across the demo week, placed with the real availability engine. */
export function planWeek(now: Date): PlannedBooking[] {
  const pick = random(42);
  const planned: PlannedBooking[] = [];
  const monday = demoWeekStart(localDate(now, PRACTICE.timezone));
  const schedule: Schedule = {
    timeZone: PRACTICE.timezone,
    openingHours: PRACTICE.openingHours,
    staff: [],
    bookings: planned,
  };
  // Past bookings are allowed: the week has already started.
  const beginningOfTime = new Date(0);

  for (let day = 0; day < 6; day++) {
    const date = addDays(monday, day);
    for (const member of STAFF) {
      schedule.staff = [member];
      const wanted = BOOKINGS_PER_DAY[pick(BOOKINGS_PER_DAY.length)]!;
      for (let n = 0; n < wanted; n++) {
        const offered = SERVICES_BY_STAFF[member.id]!;
        const serviceId = offered[pick(offered.length)];
        const service = SERVICES.find((s) => s.id === serviceId)!;
        const slots = findFreeSlots(schedule, service, date, beginningOfTime);
        const slot = slots[pick(Math.max(slots.length, 1))];
        if (!slot) break;
        const isPast = slot.endsAt < now;
        planned.push({
          ...slot,
          bufferMin: service.bufferMin,
          serviceId: service.id,
          customerId: CUSTOMERS[pick(CUSTOMERS.length)]!.id,
          status: !isPast ? 'confirmed' : pick(10) === 0 ? 'no_show' : 'completed',
        });
      }
    }
  }
  return planned;
}
