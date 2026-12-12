import { eq } from 'drizzle-orm';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { workspaces } from '@/shared/lib/db/schema';
import { requireMember } from '@/shared/lib/security/require-member';
import { addDays, localDate, zonedTime } from '@/shared/lib/time/zoned';

import {
  loadDaily,
  loadNewPatients,
  loadServiceRevenue,
  loadStaffLoad,
} from '../data/insights-repo';
import type { RangeDays } from '../data/range';
import { buildDashboard } from '../use-cases/build-dashboard';

/** The Overview's figures, read as the signed-in member, plus booking counts for this month. */
export async function getDashboard(days: RangeDays) {
  const member = await requireMember();
  return withRls(getDb(), member.userId, async (tx) => {
    const [workspace] = await tx
      .select({ timeZone: workspaces.timezone, openingHours: workspaces.openingHours })
      .from(workspaces)
      .where(eq(workspaces.id, member.workspaceId));
    if (!workspace) throw new Error('Workspace not found for member.');

    const { timeZone } = workspace;
    const today = localDate(new Date(), timeZone);
    const at = (date: string) => zonedTime(date, '00:00', timeZone);
    const from = addDays(today, 1 - days);
    const current = { from: at(from), to: at(addDays(today, 1)), timeZone };
    const monthStart = `${today.slice(0, 8)}01`;
    const month = { from: at(monthStart), to: at(addDays(monthStart, 42)), timeZone };
    const ws = member.workspaceId;

    const [daily, newPatients, services, staffLoad, monthDaily] = await Promise.all([
      loadDaily(tx, ws, { ...current, from: at(addDays(from, -days)) }),
      loadNewPatients(tx, ws, { ...current, from: at(addDays(from, -days)) }),
      loadServiceRevenue(tx, ws, current),
      loadStaffLoad(tx, ws, current),
      loadDaily(tx, ws, month),
    ]);
    return {
      today,
      days,
      dashboard: buildDashboard({
        days,
        today,
        ...workspace,
        daily,
        newPatients,
        services,
        staffLoad,
      }),
      bookedDays: Object.fromEntries(monthDaily.map((row) => [row.day, row.booked])),
    };
  });
}
