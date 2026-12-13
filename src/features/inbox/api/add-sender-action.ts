'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { addPatientForMember } from '@/features/patients';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { linkSender, loadMessage } from '../data/inbox-repo';

type Result = { ok: true; existingName: string | null } | { ok: false; message: string };

const STALE = 'This message has changed. Refresh to see the latest.';

/**
 * A person adds an unknown sender as a patient (or picks the existing record with the same
 * number) and the message is attached to them, so the suggestion can be booked.
 */
export async function addSenderAction(raw: unknown): Promise<Result> {
  const member = await requireMember();
  const ids = z.object({ messageId: z.uuid() }).safeParse(raw);
  if (!ids.success) return { ok: false, message: STALE };
  const message = await withRls(getDb(), member.userId, (tx) =>
    loadMessage(tx, member.workspaceId, ids.data.messageId),
  );
  if (!message || message.customerId) return { ok: false, message: STALE };

  const patient = await addPatientForMember(raw);
  if (!patient.ok) return patient;
  await withRls(getDb(), member.userId, (tx) =>
    linkSender(tx, member.workspaceId, message.id, patient.id),
  );
  revalidatePath('/inbox');
  return { ok: true, existingName: patient.existing?.name ?? null };
}
