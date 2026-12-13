'use server';

import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { sendEmail } from '@/shared/lib/email/send-email';
import { requirePlatformAdmin } from '@/shared/lib/security/require-platform-admin';

import { approvedEmail, rejectedEmail } from '../data/emails';
import { createPractice, lockPending, recordDecision } from '../data/requests-repo';
import { approveRequest, rejectRequest, type Decided } from '../use-cases/decide-request';

export type DecisionOutcome = { ok: true } | { ok: false; message: string };

const approveSchema = z.object({ requestId: z.uuid() });
const rejectSchema = approveSchema.extend({
  note: z
    .string()
    .trim()
    .min(3, { message: 'Tell them briefly why, so they know what to do next.' })
    .max(300, { message: 'Keep the reason under 300 characters.' }),
});

const ALREADY = 'Someone already decided this request. The list has been refreshed.';
const INVALID = 'That request could not be found.';

// Creating a practice and its owner is system work: it runs on the server's own connection,
// and only after requirePlatformAdmin() has confirmed who is asking.
async function decide(
  adminId: string,
  run: (deps: Parameters<typeof approveRequest>[0]) => Promise<Decided>,
) {
  const result = await getDb().transaction((tx) =>
    run({
      lockPending: (id) => lockPending(tx, id),
      createPractice: (name, ownerId) => createPractice(tx, name, ownerId),
      recordApproval: (id, workspaceId) =>
        recordDecision(tx, id, { adminId, status: 'approved', workspaceId }),
      recordRejection: (id, note) => recordDecision(tx, id, { adminId, status: 'rejected', note }),
    }),
  );
  revalidatePath('/admin');
  return result;
}

export async function approveRequestAction(raw: unknown): Promise<DecisionOutcome> {
  const admin = await requirePlatformAdmin();
  const parsed = approveSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: INVALID };
  const result = await decide(admin.userId, (deps) => approveRequest(deps, parsed.data.requestId));
  if (!result.ok) return { ok: false, message: ALREADY };
  // After the response: a slow or failing email must not undo or delay the decision.
  after(() => sendEmail(approvedEmail(result.request)));
  return { ok: true };
}

export async function rejectRequestAction(raw: unknown): Promise<DecisionOutcome> {
  const admin = await requirePlatformAdmin();
  const parsed = rejectSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? INVALID };
  const { requestId, note } = parsed.data;
  const result = await decide(admin.userId, (deps) => rejectRequest(deps, requestId, note));
  if (!result.ok) return { ok: false, message: ALREADY };
  after(() => sendEmail(rejectedEmail(result.request, note)));
  return { ok: true };
}
