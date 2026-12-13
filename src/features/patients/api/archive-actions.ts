'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { hasUpcoming, setArchived } from '../data/archive-repo';
import { archivePatient, restorePatient, type ArchiveResult } from '../use-cases/archive-patient';
import type { PatientActionResult } from './run-patient-action';

const input = z.object({ patientId: z.uuid() });

const MESSAGES: Record<Exclude<ArchiveResult, 'done'>, string> = {
  not_found: 'That patient could not be found. Refresh the page and try again.',
  has_upcoming: 'This patient still has an appointment ahead. Cancel it first, then archive.',
};

async function run(raw: unknown, archive: boolean): Promise<PatientActionResult> {
  const member = await requireMember();
  const parsed = input.safeParse(raw);
  if (!parsed.success) return { ok: false, message: MESSAGES.not_found };
  const { patientId } = parsed.data;
  const ws = member.workspaceId;
  const result = await withRls(getDb(), member.userId, (tx) => {
    const set = (archived: boolean) => setArchived(tx, ws, patientId, archived);
    return archive
      ? archivePatient({ hasUpcoming: () => hasUpcoming(tx, ws, patientId), setArchived: set })
      : restorePatient({ setArchived: set });
  });
  if (result !== 'done') return { ok: false, message: MESSAGES[result] };
  revalidatePath(`/patients/${patientId}`);
  revalidatePath('/patients');
  return { ok: true };
}

export async function archivePatientAction(raw: unknown) {
  return run(raw, true);
}

export async function restorePatientAction(raw: unknown) {
  return run(raw, false);
}
