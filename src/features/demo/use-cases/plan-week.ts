import { findFreeSlots, type BusyBooking, type Schedule } from '@/features/availability';
import { addDays, addMinutes, localDate, weekdayOf } from '@/shared/lib/time/zoned';

import { CUSTOMERS, PRACTICE, SERVICES, SERVICES_BY_STAFF, STAFF } from '../data/practice';

type Status = 'confirmed' | 'completed' | 'no_show' | 'cancelled';

export type PlannedBooking = BusyBooking & {
  customerId: string;
  serviceId: string;
  status: Status;
};

type Pick = (max: number) => number;

const BOOKINGS_PER_DAY = [2, 3, 3, 4];
const HISTORY_WEEKS = 26;

/** Small seeded generator, so every reset produces the same believable practice. */
function random(seed: number): Pick {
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
export function demoWeekStart(date: string): string {
  const offset = (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).indexOf(
    weekdayOf(date),
  );
  return addDays(date, offset >= 5 ? 7 - offset : -offset);
}

/** One week of bookings, placed with the real availability engine so nothing clashes. */
function fillWeek(monday: string, pick: Pick, now: Date, statusOf: (end: Date) => Status) {
  const planned: PlannedBooking[] = [];
  const schedule: Schedule = {
    ...PRACTICE,
    timeZone: PRACTICE.timezone,
    staff: [],
    bookings: planned,
  };

  for (let day = 0; day < 6; day++) {
    const date = addDays(monday, day);
    // Only patients who had registered by then can have an appointment.
    const patients = CUSTOMERS.filter(
      (c) => !c.lapsed && addMinutes(now, -c.joinedDaysAgo * 1440) <= new Date(`${date}T12:00:00Z`),
    );
    for (const member of STAFF) {
      schedule.staff = [member];
      const wanted = BOOKINGS_PER_DAY[pick(BOOKINGS_PER_DAY.length)]!;
      for (let n = 0; n < wanted; n++) {
        const offered = SERVICES_BY_STAFF[member.id]!;
        const serviceId = offered[pick(offered.length)];
        const service = SERVICES.find((s) => s.id === serviceId)!;
        // Past bookings are allowed: the demo includes history.
        const slots = findFreeSlots(schedule, service, date, new Date(0));
        const slot = slots[pick(Math.max(slots.length, 1))];
        if (!slot) break;
        planned.push({
          ...slot,
          bufferMin: service.bufferMin,
          serviceId: service.id,
          customerId: patients[pick(patients.length)]!.id,
          status: statusOf(slot.endsAt),
        });
      }
    }
  }
  return planned;
}

/** About 40 bookings across the demo week: the past part attended or missed, the rest booked. */
export function planWeek(now: Date): PlannedBooking[] {
  const pick = random(42);
  const monday = demoWeekStart(localDate(now, PRACTICE.timezone));
  return fillWeek(monday, pick, now, (end) =>
    end >= now ? 'confirmed' : pick(10) === 0 ? 'no_show' : 'completed',
  );
}

/** Six months before the demo week, so even the 90-day view has a period to compare with. */
export function planHistory(now: Date): PlannedBooking[] {
  const pick = random(7);
  const monday = demoWeekStart(localDate(now, PRACTICE.timezone));
  const outcome = (): Status => {
    const roll = pick(100);
    return roll < 6 ? 'no_show' : roll < 10 ? 'cancelled' : 'completed';
  };
  return Array.from({ length: HISTORY_WEEKS }, (_, i) =>
    fillWeek(addDays(monday, -7 * (HISTORY_WEEKS - i)), pick, now, outcome),
  ).flat();
}
