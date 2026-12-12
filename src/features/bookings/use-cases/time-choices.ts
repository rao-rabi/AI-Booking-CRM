import { listStartTimes, type ServiceLength } from '@/features/availability';
import { addDays, clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DaySchedule } from '../data/day-schedule';

export type TimeChoice = { time: string; state: 'free' | 'taken' | 'past' | 'unchecked' };

type Request = {
  staffId: string;
  service: ServiceLength;
  date: string;
  now: Date;
  /** The booking being moved, so its own time counts as free. */
  excludeBookingId?: string;
};

/**
 * Every bookable start time for a clinician on a date. Hours are known for any date;
 * clashes only for the days on screen, so other days say "unchecked" and the server decides.
 */
export function timeChoices(schedule: DaySchedule, request: Request): TimeChoice[] {
  const loaded =
    request.date >= schedule.date && request.date < addDays(schedule.date, schedule.days);
  const times = listStartTimes(
    {
      timeZone: schedule.timeZone,
      openingHours: schedule.openingHours,
      staff: schedule.staff,
      bookings: loaded ? schedule.bookings.filter((b) => b.id !== request.excludeBookingId) : [],
    },
    request.service,
    request.staffId,
    request.date,
    request.now,
  );
  return times.map((t) => ({
    time: clockTime(minuteOfDay(t.startsAt, schedule.timeZone)),
    state: !loaded && t.state === 'free' ? 'unchecked' : t.state,
  }));
}
