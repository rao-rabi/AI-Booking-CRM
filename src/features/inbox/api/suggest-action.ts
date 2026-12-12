'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { suggestSlotForMember } from '@/features/bookings';
import { callModel } from '@/shared/lib/ai/model-client';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';
import { formatDate } from '@/shared/lib/time/format';
import { localDate, zonedTime } from '@/shared/lib/time/zoned';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

import { countAiCalls, findPendingProposal, logInboxEvent } from '../data/ai-event-repo';
import { loadMessage, loadPracticeContext } from '../data/inbox-repo';
import { aiLimits, withinBudget } from '../use-cases/ai-budget';
import { proposeFromMessage } from '../use-cases/propose-from-message';

type Result = { ok: true } | { ok: false; message: string };

const FALLBACK = {
  too_long: 'This message is too long for an AI suggestion. Please handle it yourself.',
  over_budget: "Today's AI suggestions are used up. Please handle this message yourself.",
  unavailable: 'AI suggestions are not available right now. Please handle this message yourself.',
  invalid: "The AI couldn't read this message reliably. Please handle it yourself.",
} as const;
const MISSING = 'That message could not be found. Refresh and try again.';
const HOUR_MS = 60 * 60 * 1000;

/** Asks the AI for a proposal on one message. Writes only the AI log, never a booking. */
export async function suggestAction(raw: unknown): Promise<Result> {
  const member = await requireMember();
  const messageId = z.uuid().safeParse(raw);
  if (!messageId.success) return { ok: false, message: MISSING };

  const { timeZone } = await getWorkspaceSummary(member);
  const now = new Date();
  const today = localDate(now, timeZone);
  const db = getDb();
  const loaded = await withRls(db, member.userId, async (tx) => {
    const message = await loadMessage(tx, member.workspaceId, messageId.data);
    if (!message || message.status !== 'received') return null;
    const [existing, context, practiceToday, userLastHour] = await Promise.all([
      findPendingProposal(tx, member.workspaceId, message.id),
      loadPracticeContext(tx, member.workspaceId),
      countAiCalls(tx, member.workspaceId, zonedTime(today, '00:00', timeZone)),
      countAiCalls(tx, member.workspaceId, new Date(now.getTime() - HOUR_MS), member.userId),
    ]);
    return { message, existing, context, used: { practiceToday, userLastHour } };
  });
  if (!loaded) return { ok: false, message: MISSING };
  if (loaded.existing) return { ok: true };

  const { message, context, used } = loaded;
  const result = await proposeFromMessage(
    {
      body: message.body,
      practice: context.practice,
      context: { ...context, today: `${formatDate(today, { weekday: 'short' })} ${today}` },
    },
    {
      withinBudget: async () => withinBudget(used, aiLimits()),
      callModel: (call) => callModel(call),
      findSlot: suggestSlotForMember,
      log: (entry) =>
        withRls(db, member.userId, (tx) =>
          logInboxEvent(tx, member.workspaceId, {
            ...entry,
            userId: member.userId,
            messageId: message.id,
            chars: message.body.length,
          }),
        ),
    },
  );
  revalidatePath('/inbox');
  return result.ok ? { ok: true } : { ok: false, message: FALLBACK[result.reason] };
}
