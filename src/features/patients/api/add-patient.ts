import { revalidatePath } from 'next/cache';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { findByContact, insertPatient } from '../data/new-patient-repo';
import { newPatientSchema } from '../data/patient-schemas';
import { addPatient, type AddPatientResult } from '../use-cases/add-patient';

export type AddPatientOutcome = ({ ok: true } & AddPatientResult) | { ok: false; message: string };

const INVALID = 'Some details are missing or invalid. Please check and try again.';

/** Adds a patient as the signed-in member, or finds the one who already has these details. */
export async function addPatientForMember(raw: unknown): Promise<AddPatientOutcome> {
  const member = await requireMember();
  const parsed = newPatientSchema.safeParse(raw);
  if (!parsed.success) {
    const friendly = parsed.error.issues.find(
      (issue) => issue.code === 'custom' || issue.code === 'too_small',
    );
    return { ok: false, message: friendly?.message ?? INVALID };
  }
  const result = await withRls(getDb(), member.userId, (tx) =>
    addPatient(
      {
        findByContact: (patient) => findByContact(tx, member.workspaceId, patient),
        insertPatient: (patient) => insertPatient(tx, member.workspaceId, patient),
      },
      parsed.data,
    ),
  );
  revalidatePath('/patients');
  return { ok: true, ...result };
}
