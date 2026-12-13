import type { Tx } from '@/shared/lib/db/client';
import { aiEvents } from '@/shared/lib/db/schema';

import type { ReadLog } from '../use-cases/read-question';

/** Logs a question's length and how it was read; never the question text itself. */
export async function logQuestion(
  tx: Tx,
  member: { workspaceId: string; userId: string },
  chars: number,
  entry: ReadLog,
) {
  const { understood, ...rest } = entry;
  await tx.insert(aiEvents).values({
    ...rest,
    workspaceId: member.workspaceId,
    userId: member.userId,
    feature: 'command_bar',
    input: { chars },
    decision: understood ? 'pending' : 'failed',
  });
}
