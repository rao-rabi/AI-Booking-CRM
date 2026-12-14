import { getDb } from '@/shared/lib/db/db';
import { messages } from '@/shared/lib/db/schema';

/** A patient's message from the public page, waiting in the practice's Inbox. */
export async function saveWebMessage(workspaceId: string, customerId: string, body: string) {
  await getDb().insert(messages).values({
    workspaceId,
    customerId,
    direction: 'inbound',
    channel: 'web',
    body,
    status: 'received',
  });
}
