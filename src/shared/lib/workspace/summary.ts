import { and, count, eq } from 'drizzle-orm';
import { cache } from 'react';

import { getDb } from '../db/db';
import { withRls } from '../db/rls';
import { messages, workspaces } from '../db/schema';
import type { Member } from '../security/membership';

export type WorkspaceSummary = { name: string; timeZone: string; waitingMessages: number };

/** What the app shell shows on every page: practice name and unanswered messages. */
export const getWorkspaceSummary = cache(async (member: Member): Promise<WorkspaceSummary> =>
  withRls(getDb(), member.userId, async (tx) => {
    const [[workspace], [waiting]] = await Promise.all([
      tx
        .select({ name: workspaces.name, timeZone: workspaces.timezone })
        .from(workspaces)
        .where(eq(workspaces.id, member.workspaceId)),
      tx
        .select({ total: count() })
        .from(messages)
        .where(
          and(
            eq(messages.workspaceId, member.workspaceId),
            eq(messages.direction, 'inbound'),
            eq(messages.status, 'received'),
          ),
        ),
    ]);
    if (!workspace) throw new Error('Workspace not found for member.');
    return { ...workspace, waitingMessages: waiting?.total ?? 0 };
  }),
);
