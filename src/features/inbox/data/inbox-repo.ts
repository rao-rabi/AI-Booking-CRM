import { and, asc, desc, eq, isNull } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { customers, messages, services, staff, workspaces } from '@/shared/lib/db/schema';

const messageFields = {
  id: messages.id,
  body: messages.body,
  channel: messages.channel,
  status: messages.status,
  createdAt: messages.createdAt,
  customerId: messages.customerId,
  customerName: customers.name,
};

const inbound = (workspaceId: string) =>
  and(eq(messages.workspaceId, workspaceId), eq(messages.direction, 'inbound'));

/** Inbound messages still waiting for someone, newest first. */
export async function listWaiting(tx: Tx, workspaceId: string) {
  return tx
    .select(messageFields)
    .from(messages)
    .leftJoin(customers, eq(customers.id, messages.customerId))
    .where(and(inbound(workspaceId), eq(messages.status, 'received')))
    .orderBy(desc(messages.createdAt));
}

export async function loadMessage(tx: Tx, workspaceId: string, messageId: string) {
  const [message] = await tx
    .select(messageFields)
    .from(messages)
    .leftJoin(customers, eq(customers.id, messages.customerId))
    .where(and(inbound(workspaceId), eq(messages.id, messageId)));
  return message ?? null;
}
export type InboxMessage = NonNullable<Awaited<ReturnType<typeof loadMessage>>>;

/** Only names go to the model: no prices, contact details or medical data. */
export async function loadPracticeContext(tx: Tx, workspaceId: string) {
  const [practice, serviceList, team] = await Promise.all([
    tx.select({ name: workspaces.name }).from(workspaces).where(eq(workspaces.id, workspaceId)),
    tx
      .select({ id: services.id, name: services.name })
      .from(services)
      .where(eq(services.workspaceId, workspaceId))
      .orderBy(asc(services.name)),
    tx
      .select({ id: staff.id, name: staff.name })
      .from(staff)
      .where(eq(staff.workspaceId, workspaceId))
      .orderBy(asc(staff.name)),
  ]);
  return { practice: practice[0]?.name ?? '', services: serviceList, clinicians: team };
}

/**
 * Takes the message out of the Inbox and, when there is one, queues the reply.
 * Returns the queued reply's id when it still has to be emailed.
 */
export async function closeMessage(
  tx: Tx,
  workspaceId: string,
  message: InboxMessage,
  reply: string | null,
): Promise<string | null> {
  await tx
    .update(messages)
    .set({ status: 'handled' })
    .where(and(inbound(workspaceId), eq(messages.id, message.id)));
  if (!reply || !message.customerId) return null;
  // WhatsApp is simulated in the demo; email and website replies are sent by email.
  const simulated = message.channel === 'whatsapp';
  const [queued] = await tx
    .insert(messages)
    .values({
      workspaceId,
      customerId: message.customerId,
      direction: 'outbound',
      channel: message.channel,
      body: reply,
      status: simulated ? 'sent' : 'approved',
    })
    .returning({ id: messages.id });
  return simulated ? null : (queued?.id ?? null);
}

/** Attaches an unmatched message to the patient a person chose. */
export async function linkSender(
  tx: Tx,
  workspaceId: string,
  messageId: string,
  customerId: string,
) {
  await tx
    .update(messages)
    .set({ customerId })
    .where(and(inbound(workspaceId), eq(messages.id, messageId), isNull(messages.customerId)));
}
