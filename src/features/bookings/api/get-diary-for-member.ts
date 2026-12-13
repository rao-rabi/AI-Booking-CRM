import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadBookingOptions } from '../data/booking-options';
import { loadDaySchedule } from '../data/day-schedule';

// A fortnight is the furthest anyone asks about at the front desk.
const MAX_DAYS = 14;

/** Read-only: clinicians, live appointments and treatments for a run of days. */
export async function getDiaryForMember(from: string, days: number) {
  const member = await requireMember();
  return withRls(getDb(), member.userId, async (tx) => {
    const [schedule, options] = await Promise.all([
      loadDaySchedule(tx, member.workspaceId, from, Math.min(Math.max(days, 1), MAX_DAYS)),
      loadBookingOptions(tx, member.workspaceId),
    ]);
    if (!schedule) throw new Error('Workspace not found for member.');
    return { ...schedule, services: options.services };
  });
}
