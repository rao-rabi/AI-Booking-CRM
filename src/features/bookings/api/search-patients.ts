import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { type PatientOption, searchPatients } from '../data/patient-search';

const querySchema = z.string().trim().max(100);

/** Read-only patient lookup for the booking form, as the signed-in member. */
export async function searchPatientsForMember(raw: unknown): Promise<PatientOption[] | null> {
  const member = await requireMember();
  const parsed = querySchema.safeParse(raw ?? '');
  if (!parsed.success) return null;
  return withRls(getDb(), member.userId, (tx) =>
    searchPatients(tx, member.workspaceId, parsed.data),
  );
}
