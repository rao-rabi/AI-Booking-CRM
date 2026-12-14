import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { messages } from '@/shared/lib/db/schema';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';

import { closeMessage, loadMessage } from './inbox-repo';
import { loadQueuedReply, markReply } from './reply-repo';

describe('replies', () => {
  test('an email reply is queued to the patient until it is sent; WhatsApp is not', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Reply practice');
      const userId = await addMember(tx, p.workspaceId);
      const inbound = (channel: 'email' | 'whatsapp') =>
        tx
          .insert(messages)
          .values({
            workspaceId: p.workspaceId,
            customerId: p.customerId,
            direction: 'inbound',
            channel,
            body: 'Can I move my check-up?',
            status: 'received',
          })
          .returning({ id: messages.id });
      const [[email], [whatsapp]] = await Promise.all([inbound('email'), inbound('whatsapp')]);

      await withRls(tx, userId, async (rls) => {
        const close = async (id: string) =>
          closeMessage(rls, p.workspaceId, (await loadMessage(rls, p.workspaceId, id))!, 'Done.');
        const replyId = await close(email!.id);
        expect(await close(whatsapp!.id)).toBeNull();

        expect(await loadQueuedReply(rls, p.workspaceId, replyId!)).toEqual({
          body: 'Done.',
          to: 'sam@example.com',
          practiceName: 'Reply practice',
        });
        await markReply(rls, p.workspaceId, replyId!, 'sent');
        expect(await loadQueuedReply(rls, p.workspaceId, replyId!)).toBeNull();
      });
    });
  });
});
