import { and, desc, eq, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { aiEvents } from '@/shared/lib/db/schema';

/** The proposal already made for a message, so asking again costs no tokens. */
export async function findPendingProposal(tx: Tx, workspaceId: string, messageId: string) {
  const [event] = await tx
    .select({ id: aiEvents.id, output: aiEvents.output })
    .from(aiEvents)
    .where(
      and(
        eq(aiEvents.workspaceId, workspaceId),
        eq(aiEvents.feature, 'inbox'),
        eq(aiEvents.decision, 'pending'),
        sql`${aiEvents.input}->>'messageId' = ${messageId}`,
      ),
    )
    .orderBy(desc(aiEvents.createdAt))
    .limit(1);
  return event ?? null;
}

type AiEventEntry = {
  userId: string;
  messageId: string;
  chars: number;
  model: string;
  output: unknown;
  inputTokens: number;
  outputTokens: number;
  decision: 'pending' | 'failed';
};

/** Logs the call without the message text: the id is enough to find it. */
export async function logInboxEvent(tx: Tx, workspaceId: string, entry: AiEventEntry) {
  const { messageId, chars, ...rest } = entry;
  const [row] = await tx
    .insert(aiEvents)
    .values({ ...rest, workspaceId, feature: 'inbox', input: { messageId, chars } })
    .returning({ id: aiEvents.id });
  if (!row) throw new Error('The AI event was not logged.');
  return row.id;
}

export async function recordDecision(
  tx: Tx,
  workspaceId: string,
  eventId: string,
  decision: 'accepted' | 'discarded',
) {
  await tx
    .update(aiEvents)
    .set({ decision })
    .where(
      and(
        eq(aiEvents.id, eventId),
        eq(aiEvents.workspaceId, workspaceId),
        eq(aiEvents.decision, 'pending'),
      ),
    );
}
