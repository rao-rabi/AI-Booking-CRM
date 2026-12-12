import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { findPendingProposal } from '../data/ai-event-repo';
import { listWaiting, loadMessage } from '../data/inbox-repo';
import { proposalSchema } from '../data/proposal-schema';

/** Waiting messages, and the selected one with any proposal already made for it. */
export async function getInbox(selectedId: string | undefined) {
  const member = await requireMember();
  return withRls(getDb(), member.userId, async (tx) => {
    const waiting = await listWaiting(tx, member.workspaceId);
    const id = waiting.some((message) => message.id === selectedId) ? selectedId : waiting[0]?.id;
    if (!id) return { waiting, selected: null };
    const [message, event] = await Promise.all([
      loadMessage(tx, member.workspaceId, id),
      findPendingProposal(tx, member.workspaceId, id),
    ]);
    const proposal = proposalSchema.safeParse(event?.output);
    return {
      waiting,
      selected: message && {
        message,
        suggestion:
          event && proposal.success ? { eventId: event.id, proposal: proposal.data } : null,
      },
    };
  });
}
export type InboxView = Awaited<ReturnType<typeof getInbox>>;
