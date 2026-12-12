import { addMinutes } from '@/shared/lib/time/zoned';

import { isClear, type Schedule, type ServiceLength, workingWindows } from './find-free-slots';

const SLOT_STEP_MIN = 15;

export type StartTime = { startsAt: Date; state: 'free' | 'taken' | 'past' };

/**
 * Every start time on a 15-minute grid where the service fits in the staff member's hours,
 * marked free, taken or past. Forms offer only these, so an impossible time cannot be picked.
 */
export function listStartTimes(
  schedule: Schedule,
  service: ServiceLength,
  staffId: string,
  date: string,
  now: Date,
): StartTime[] {
  const staff = schedule.staff.find((member) => member.id === staffId);
  if (!staff) return [];
  const times: StartTime[] = [];
  for (const window of workingWindows(schedule, staff, date)) {
    for (let startsAt = window.startsAt; ; startsAt = addMinutes(startsAt, SLOT_STEP_MIN)) {
      const endsAt = addMinutes(startsAt, service.durationMin);
      if (endsAt > window.endsAt) break;
      const free = isClear(schedule, { staffId, startsAt, endsAt }, service);
      times.push({ startsAt, state: startsAt < now ? 'past' : free ? 'free' : 'taken' });
    }
  }
  return times;
}
