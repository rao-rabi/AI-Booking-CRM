import type { DayBooking } from '../data/day-schedule';

export type DaySummary = {
  total: number;
  upcoming: number;
  pending: number;
  attended: number;
  missed: number;
  next: DayBooking[];
};

const NEXT_COUNT = 5;

/** The numbers on the Overview: how the day is going and who is coming in next. */
export function summariseDay(bookings: DayBooking[], now: Date): DaySummary {
  const ahead = bookings
    .filter((b) => b.endsAt > now && (b.status === 'confirmed' || b.status === 'pending'))
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  return {
    total: bookings.length,
    upcoming: ahead.length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    attended: bookings.filter((b) => b.status === 'completed').length,
    missed: bookings.filter((b) => b.status === 'no_show').length,
    next: ahead.slice(0, NEXT_COUNT),
  };
}
