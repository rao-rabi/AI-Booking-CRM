import { findFreeSlots, type ServiceLength } from '@/features/availability';
import { clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DaySchedule } from '../data/day-schedule';

const MAX_SUGGESTIONS = 24;

type Request = {
  staffId: string;
  service: ServiceLength;
  date: string;
  now: Date;
  /** The booking being moved, so its own time counts as free. */
  excludeBookingId?: string;
};

/**
 * Free start times for one clinician, from the day already on screen. Only a hint:
 * the server checks the slot again when the booking is saved.
 */
export function suggestTimes(schedule: DaySchedule, request: Request): string[] {
  if (request.date !== schedule.date) return [];
  const slots = findFreeSlots(
    {
      timeZone: schedule.timeZone,
      openingHours: schedule.openingHours,
      staff: schedule.staff.filter((member) => member.id === request.staffId),
      bookings: schedule.bookings.filter((b) => b.id !== request.excludeBookingId),
    },
    request.service,
    request.date,
    request.now,
  );
  return slots
    .slice(0, MAX_SUGGESTIONS)
    .map((slot) => clockTime(minuteOfDay(slot.startsAt, schedule.timeZone)));
}
