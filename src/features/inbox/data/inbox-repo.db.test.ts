import { sql } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { messages } from '@/shared/lib/db/schema';
import { addMember, createPractice, type Practice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback, type Tx } from '@/shared/lib/db/testing/test-db';

import { countAiCalls } from '@/shared/lib/ai/ai-usage';

import { findPendingProposal, logInboxEvent, recordDecision } from './ai-event-repo';
import { closeMessage, listWaiting, loadMessage } from './inbox-repo';

async function receive(tx: Tx, p: Practice) {
  const [row] = await tx
    .insert(messages)
    .values({
      workspaceId: p.workspaceId,
      customerId: p.customerId,
      direction: 'inbound',
      channel: 'whatsapp',
      body: 'Could I book a check-up?',
      status: 'received',
    })
    .returning({ id: messages.id });
  return row!.id;
}

const entry = (userId: string, messageId: string) => ({
  userId,
  messageId,
  chars: 24,
  model: 'small',
  output: { intent: 'book' },
  inputTokens: 90,
  outputTokens: 30,
  decision: 'pending' as const,
});

describe('Inbox data', () => {
  test('logs the call without the message text, then closes the message with a reply', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Inbox flow');
      const userId = await addMember(tx, p.workspaceId);
      const messageId = await receive(tx, p);

      await withRls(tx, userId, async (rls) => {
        const eventId = await logInboxEvent(rls, p.workspaceId, entry(userId, messageId));
        const pending = await findPendingProposal(rls, p.workspaceId, messageId);
        expect(pending?.id).toBe(eventId);
        expect(await countAiCalls(rls, p.workspaceId, new Date(0), userId)).toBe(1);

        const message = await loadMessage(rls, p.workspaceId, messageId);
        await recordDecision(rls, p.workspaceId, eventId, 'accepted');
        await closeMessage(rls, p.workspaceId, message!, 'Booked for Tuesday.');

        expect(await findPendingProposal(rls, p.workspaceId, messageId)).toBeNull();
        expect(await listWaiting(rls, p.workspaceId)).toEqual([]);
        const logged = await rls.execute(sql`select input from ai_events`);
        expect(logged[0]?.input).toEqual({ messageId, chars: 24 });
      });
    });
  });

  test("another practice can't read the messages or the AI log, and the log can't be rewritten", async () => {
    await inRollback(async (tx) => {
      const mine = await createPractice(tx, 'Inbox mine');
      const theirs = await createPractice(tx, 'Inbox theirs');
      const me = await addMember(tx, mine.workspaceId);
      const outsider = await addMember(tx, theirs.workspaceId);
      const messageId = await receive(tx, mine);

      await withRls(tx, me, (rls) => logInboxEvent(rls, mine.workspaceId, entry(me, messageId)));
      await withRls(tx, outsider, async (rls) => {
        expect(await listWaiting(rls, mine.workspaceId)).toEqual([]);
        expect(await findPendingProposal(rls, mine.workspaceId, messageId)).toBeNull();
        expect(await countAiCalls(rls, mine.workspaceId, new Date(0))).toBe(0);
      });
      await withRls(tx, me, async (rls) => {
        expect(
          await errorCode(rls, (sp) => sp.execute(sql`update ai_events set output = null`)),
        ).toBe('42501');
        expect(await errorCode(rls, (sp) => sp.execute(sql`delete from ai_events`))).toBe('42501');
      });
    });
  });
});
