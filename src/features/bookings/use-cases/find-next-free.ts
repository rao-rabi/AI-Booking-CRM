import { findFreeSlots, type ServiceLength } from '@/features/availability';
import { addDays, clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DaySchedule } from '../data/day-schedule';

export type NextFree = { date: string; time: string } | null;

/** The earliest free start for one clinician across the loaded days. */
export function findNextFree(
  schedule: DaySchedule,
  request: { staffId: string; service: ServiceLength; now: Date },
): NextFree {
  const single = {
    ...schedule,
    staff: schedule.staff.filter((member) => member.id === request.staffId),
  };
  for (let day = 0; day < schedule.days; day++) {
    const date = addDays(schedule.date, day);
    const [first] = findFreeSlots(single, request.service, date, request.now);
    if (first) return { date, time: clockTime(minuteOfDay(first.startsAt, schedule.timeZone)) };
  }
  return null;
}
