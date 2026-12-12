import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';
import { localDate } from '@/shared/lib/time/zoned';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

import { loadBookingOptions } from '../data/booking-options';
import { loadDaySchedule } from '../data/day-schedule';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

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

/** Everything the schedule screen shows for one day, read as the signed-in member. */
export async function getDayView(requestedDate?: string) {
  const member = await requireMember();
  const { timeZone } = await getWorkspaceSummary(member);
  const date = resolveDate(requestedDate, timeZone);

  return withRls(getDb(), member.userId, async (tx) => {
    const [schedule, options] = await Promise.all([
      loadDaySchedule(tx, member.workspaceId, date),
      loadBookingOptions(tx, member.workspaceId),
    ]);
    if (!schedule) throw new Error('Workspace not found for member.');
    return { schedule, options, today: localDate(new Date(), timeZone) };
  });
}

export type DayView = Awaited<ReturnType<typeof getDayView>>;
