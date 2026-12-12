import { workingWindows } from '@/features/availability';
import { clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DaySchedule } from '../data/day-schedule';

const weekdayName = (date: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  );

/** "Dr Patel works 09:00–13:00 on Saturdays", so people know why a time is not offered. */
export function describeHours(schedule: DaySchedule, staffId: string, date: string): string {
  const member = schedule.staff.find((s) => s.id === staffId);
  if (!member) return '';
  const windows = workingWindows(schedule, member, date);
  const day = `${weekdayName(date)}s`;
  if (windows.length === 0) return `${member.name} does not work on ${day}.`;
  const local = (at: Date) => clockTime(minuteOfDay(at, schedule.timeZone));
  const ranges = windows.map((w) => `${local(w.startsAt)}–${local(w.endsAt)}`).join(' and ');
  return `${member.name} works ${ranges} on ${day}.`;
}
