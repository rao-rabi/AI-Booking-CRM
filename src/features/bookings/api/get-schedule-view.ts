import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';
import { addDays, localDate, weekdayOf } from '@/shared/lib/time/zoned';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

import { loadBookingOptions } from '../data/booking-options';
import { loadDaySchedule } from '../data/day-schedule';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const WEEK_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export type ScheduleMode = 'day' | 'week';

/** A real calendar date, or today in the practice's timezone when the URL has none or junk. */
function resolveDate(requested: string | undefined, timeZone: string): string {
  if (requested && ISO_DATE.test(requested)) {
    const parsed = new Date(`${requested}T12:00:00Z`);
    if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(requested)) {
      return requested;
    }
  }
  return localDate(new Date(), timeZone);
}

/** UK weeks start on Monday. */
function mondayOf(date: string): string {
  return addDays(date, -WEEK_ORDER.indexOf(weekdayOf(date)));
}

/**
 * Everything the schedule shows, read as the signed-in member: one day, or the week
 * containing the requested date. `focus` is the requested day inside that range.
 */
export async function getScheduleView(mode: ScheduleMode, requestedDate?: string) {
  const member = await requireMember();
  const { timeZone } = await getWorkspaceSummary(member);
  const focus = resolveDate(requestedDate, timeZone);
  const start = mode === 'week' ? mondayOf(focus) : focus;

  return withRls(getDb(), member.userId, async (tx) => {
    const [schedule, options] = await Promise.all([
      loadDaySchedule(tx, member.workspaceId, start, mode === 'week' ? 7 : 1),
      loadBookingOptions(tx, member.workspaceId),
    ]);
    if (!schedule) throw new Error('Workspace not found for member.');
    return { mode, focus, schedule, options, today: localDate(new Date(), timeZone) };
  });
}

export type ScheduleView = Awaited<ReturnType<typeof getScheduleView>>;
