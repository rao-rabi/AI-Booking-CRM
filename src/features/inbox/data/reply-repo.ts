import { and, eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { customers, messages, workspaces } from '@/shared/lib/db/schema';

export type QueuedReply = { body: string; to: string | null; practiceName: string };

/** A reply a person approved that has not been sent yet, with where it goes. */
export async function loadQueuedReply(
  tx: Tx,
  workspaceId: string,
  replyId: string,
): Promise<QueuedReply | null> {
  const [row] = await tx
    .select({ body: messages.body, to: customers.email, practiceName: workspaces.name })
    .from(messages)
    .innerJoin(customers, eq(customers.id, messages.customerId))
    .innerJoin(workspaces, eq(workspaces.id, messages.workspaceId))
    .where(
      and(
        eq(messages.workspaceId, workspaceId),
        eq(messages.id, replyId),
        eq(messages.direction, 'outbound'),
        eq(messages.status, 'approved'),
      ),
    );
  return row ?? null;
}

export async function markReply(
  tx: Tx,
  workspaceId: string,
  replyId: string,
  status: 'sent' | 'failed',
) {
  await tx
    .update(messages)
    .set({ status })
    .where(and(eq(messages.workspaceId, workspaceId), eq(messages.id, replyId)));
}
