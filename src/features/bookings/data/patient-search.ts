import { and, asc, eq, isNull } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { patientMatches } from '@/shared/lib/db/patient-match';
import { customers } from '@/shared/lib/db/schema';

export type PatientOption = { id: string; name: string; phone: string | null };

const RESULTS = 8;

/** Patients whose name, or phone digits, contain the query: a short list for a picker. */
export async function searchPatients(
  tx: Tx,
  workspaceId: string,
  query: string,
): Promise<PatientOption[]> {
  return tx
    .select({ id: customers.id, name: customers.name, phone: customers.phone })
    .from(customers)
    .where(
      and(
        eq(customers.workspaceId, workspaceId),
        isNull(customers.archivedAt),
        patientMatches(query),
      ),
    )
    .orderBy(asc(customers.name))
    .limit(RESULTS);
}
