import { and, count, eq, gte } from 'drizzle-orm';

import type { Tx } from '../db/client';
import { aiEvents } from '../db/schema';
import { zonedTime } from '../time/zoned';

const HOUR_MS = 60 * 60 * 1000;

/** AI calls since a time, for the whole practice or one person. */
export async function countAiCalls(tx: Tx, workspaceId: string, since: Date, userId?: string) {
  const [row] = await tx
    .select({ total: count() })
    .from(aiEvents)
    .where(
      and(
        eq(aiEvents.workspaceId, workspaceId),
        gte(aiEvents.createdAt, since),
        userId ? eq(aiEvents.userId, userId) : undefined,
      ),
    );
  return row?.total ?? 0;
}

/** What the AI budget counts: the practice's calls today and this person's in the last hour. */
export async function aiUsage(
  tx: Tx,
  member: { workspaceId: string; userId: string },
  today: string,
  timeZone: string,
  now = new Date(),
) {
  const [practiceToday, userLastHour] = await Promise.all([
    countAiCalls(tx, member.workspaceId, zonedTime(today, '00:00', timeZone)),
    countAiCalls(tx, member.workspaceId, new Date(now.getTime() - HOUR_MS), member.userId),
  ]);
  return { practiceToday, userLastHour };
}
