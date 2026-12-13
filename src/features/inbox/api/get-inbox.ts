import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { localDate, zonedTime } from '@/shared/lib/time/zoned';

import { findPendingProposal } from '../data/ai-event-repo';
import { listWaiting, loadMessage } from '../data/inbox-repo';
import { proposalSchema } from '../data/proposal-schema';
import { aiLimits } from '@/shared/lib/ai/ai-budget';
import { countAiCalls } from '@/shared/lib/ai/ai-usage';
import { detectUrgency, urgentFirst } from '../use-cases/detect-urgency';

/**
 * Waiting messages, urgent ones first, the selected one with any proposal already made for it, and how many
 * AI suggestions the practice has left today.
 */
export async function getInbox(selectedId: string | undefined, timeZone: string) {
  const member = await requireMember();
  const startOfDay = zonedTime(localDate(new Date(), timeZone), '00:00', timeZone);
  return withRls(getDb(), member.userId, async (tx) => {
    const [received, usedToday] = await Promise.all([
      listWaiting(tx, member.workspaceId),
      countAiCalls(tx, member.workspaceId, startOfDay),
    ]);
    const waiting = urgentFirst(received);
    const aiLeft = Math.max(0, aiLimits().daily - usedToday);
    const id = waiting.some((message) => message.id === selectedId) ? selectedId : waiting[0]?.id;
    if (!id) return { waiting, aiLeft, selected: null };
    const [message, event] = await Promise.all([
      loadMessage(tx, member.workspaceId, id),
      findPendingProposal(tx, member.workspaceId, id),
    ]);
    const proposal = proposalSchema.safeParse(event?.output);
    return {
      waiting,
      aiLeft,
      selected: message && {
        message,
        urgency: detectUrgency(message.body),
        suggestion:
          event && proposal.success ? { eventId: event.id, proposal: proposal.data } : null,
      },
    };
  });
}
export type InboxView = Awaited<ReturnType<typeof getInbox>>;
