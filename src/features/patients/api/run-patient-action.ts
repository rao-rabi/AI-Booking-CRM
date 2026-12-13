import { revalidatePath } from 'next/cache';
import type { z } from 'zod';

import type { Tx } from '@/shared/lib/db/client';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { can, type Permission } from '@/shared/lib/security/permissions';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadPatientDetails } from '../data/patient-repo';
import { changeRecord } from '../use-cases/change-record';

export type PatientActionResult = { ok: true } | { ok: false; message: string };

const NOT_FOUND = 'That patient or entry could not be found. Refresh the page and try again.';
const NOT_ALLOWED = 'Only the clinical team can change medical records.';
const INVALID = 'Some details are missing or invalid. Please check and try again.';

type Context<T> = { tx: Tx; workspaceId: string; input: T };

/** Member (and, when given, permission) check, validation, then a change to one patient's record with a friendly result. */
export async function runPatientAction<S extends z.ZodType<{ patientId: string }>>(
  schema: S,
  raw: unknown,
  change: (context: Context<z.infer<S>>) => Promise<boolean | void>,
  permission?: Permission,
): Promise<PatientActionResult> {
  const member = await requireMember();
  if (permission && !can(member.role, permission)) return { ok: false, message: NOT_ALLOWED };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const custom = parsed.error.issues.find(
      (issue) => issue.code === 'custom' || issue.code === 'too_small',
    );
    return { ok: false, message: custom?.message ?? INVALID };
  }
  const input = parsed.data;
  const result = await withRls(getDb(), member.userId, (tx) =>
    changeRecord(
      async () => (await loadPatientDetails(tx, member.workspaceId, input.patientId)) !== null,
      () => change({ tx, workspaceId: member.workspaceId, input }),
    ),
  );
  if (result === 'not_found') return { ok: false, message: NOT_FOUND };
  revalidatePath(`/patients/${input.patientId}`);
  return { ok: true };
}
