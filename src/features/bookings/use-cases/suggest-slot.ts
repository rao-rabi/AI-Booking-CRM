import { findFreeSlots, type ServiceLength } from '@/features/availability';
import { addDays, clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DaySchedule } from '../data/day-schedule';

export type TimeOfDay = 'morning' | 'afternoon' | 'any';
export type SuggestedSlot = { staffId: string; date: string; time: string } | null;

const NOON = 12 * 60;

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

const fits = (minute: number, part: TimeOfDay) =>
  part === 'any' || (part === 'morning' ? minute < NOON : minute >= NOON);

/**
 * The earliest real free start matching what a patient asked for: any clinician unless
 * one is named, and morning or afternoon if they said so. Computed here, never by the AI.
 */
export function suggestSlot(
  schedule: DaySchedule,
  request: {
    service: ServiceLength;
    staffId: string | null;
    timeOfDay: TimeOfDay;
    notBefore?: string | null;
    now: Date;
  },
): SuggestedSlot {
  const staff = request.staffId
    ? schedule.staff.filter((member) => member.id === request.staffId)
    : schedule.staff;
  const earliest = request.notBefore ? minutesOf(request.notBefore) : 0;
  for (let day = 0; day < schedule.days; day++) {
    const date = addDays(schedule.date, day);
    const slots = findFreeSlots({ ...schedule, staff }, request.service, date, request.now)
      .map((slot) => ({ ...slot, minute: minuteOfDay(slot.startsAt, schedule.timeZone) }))
      .filter((slot) => fits(slot.minute, request.timeOfDay) && slot.minute >= earliest)
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
    const first = slots[0];
    if (first) return { staffId: first.staffId, date, time: clockTime(first.minute) };
  }
  return null;
}
