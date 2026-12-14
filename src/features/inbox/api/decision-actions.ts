'use server';

import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { z } from 'zod';

import { createBookingAction } from '@/features/bookings';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { sendEmail } from '@/shared/lib/email/send-email';
import type { SignedInMember } from '@/shared/lib/security/membership';
import { requireMember } from '@/shared/lib/security/require-member';

import { findPendingProposal, recordDecision } from '../data/ai-event-repo';
import { closeMessage, loadMessage } from '../data/inbox-repo';
import { proposalSchema } from '../data/proposal-schema';
import { loadQueuedReply, markReply } from '../data/reply-repo';
import { deliverReply } from '../use-cases/deliver-reply';

type Result = { ok: true } | { ok: false; message: string };

const decisionSchema = z.object({ messageId: z.uuid(), eventId: z.uuid() });
const STALE = 'This suggestion has already been dealt with. Refresh to see the latest.';
const NO_PATIENT = 'Match this sender to a patient before booking, or handle it yourself.';

/** The proposal as stored, only if it is still waiting for this message. */
async function loadDecision(userId: string, workspaceId: string, raw: unknown) {
  const ids = decisionSchema.safeParse(raw);
  if (!ids.success) return null;
  return withRls(getDb(), userId, async (tx) => {
    const message = await loadMessage(tx, workspaceId, ids.data.messageId);
    const event = await findPendingProposal(tx, workspaceId, ids.data.messageId);
    const proposal = proposalSchema.safeParse(event?.output);
    if (!message || event?.id !== ids.data.eventId || !proposal.success) return null;
    return { message, eventId: event.id, proposal: proposal.data };
  });
}

/** Emails an approved reply once the response has gone, so staff never wait on it. */
function deliverLater(member: SignedInMember, replyId: string) {
  after(() =>
    withRls(getDb(), member.userId, (tx) =>
      deliverReply({
        load: () => loadQueuedReply(tx, member.workspaceId, replyId),
        send: sendEmail,
        mark: (status) => markReply(tx, member.workspaceId, replyId, status),
      }),
    ),
  );
}

/** A person accepts: only now is the booking made, through the normal booking rules. */
export async function acceptProposalAction(raw: unknown): Promise<Result> {
  const member = await requireMember();
  const decision = await loadDecision(member.userId, member.workspaceId, raw);
  if (!decision) return { ok: false, message: STALE };
  const { message, eventId, proposal } = decision;

  if (proposal.booking) {
    if (!message.customerId) return { ok: false, message: NO_PATIENT };
    // The event id doubles as the idempotency key, so a double click books once.
    const booked = await createBookingAction({
      customerId: message.customerId,
      serviceId: proposal.booking.serviceId,
      staffId: proposal.booking.staffId,
      date: proposal.booking.date,
      time: proposal.booking.time,
      idempotencyKey: eventId,
    });
    if (!booked.ok) return booked;
  }
  const replyId = await withRls(getDb(), member.userId, async (tx) => {
    await recordDecision(tx, member.workspaceId, eventId, 'accepted');
    return closeMessage(tx, member.workspaceId, message, proposal.reply);
  });
  if (replyId) deliverLater(member, replyId);
  revalidatePath('/inbox');
  return { ok: true };
}

/** A person discards: the message stays in the Inbox to be handled by hand. */
export async function discardProposalAction(raw: unknown): Promise<Result> {
  const member = await requireMember();
  const decision = await loadDecision(member.userId, member.workspaceId, raw);
  if (!decision) return { ok: false, message: STALE };
  await withRls(getDb(), member.userId, (tx) =>
    recordDecision(tx, member.workspaceId, decision.eventId, 'discarded'),
  );
  revalidatePath('/inbox');
  return { ok: true };
}

/** The manual path: someone dealt with the message themselves. */
export async function markHandledAction(raw: unknown): Promise<Result> {
  const member = await requireMember();
  const messageId = z.uuid().safeParse(raw);
  if (!messageId.success) return { ok: false, message: STALE };
  const handled = await withRls(getDb(), member.userId, async (tx) => {
    const message = await loadMessage(tx, member.workspaceId, messageId.data);
    if (!message) return false;
    const open = await findPendingProposal(tx, member.workspaceId, message.id);
    if (open) await recordDecision(tx, member.workspaceId, open.id, 'discarded');
    await closeMessage(tx, member.workspaceId, message, null);
    return true;
  });
  if (!handled) return { ok: false, message: STALE };
  revalidatePath('/inbox');
  return { ok: true };
}
