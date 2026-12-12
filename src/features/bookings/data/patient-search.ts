import { and, asc, eq, ilike, or, type SQL } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { customers } from '@/shared/lib/db/schema';

export type PatientOption = { id: string; name: string; phone: string | null };

const RESULTS = 8;
// ILIKE treats % and _ as wildcards; typed text must match literally.
const literal = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Patients whose name, or phone digits, contain the query: a short list for a picker. */
export async function searchPatients(
  tx: Tx,
  workspaceId: string,
  query: string,
): Promise<PatientOption[]> {
  const text = query.trim();
  // Phones are stored as +44…, but UK staff type the national form 07…
  const digits = text.replace(/\D/g, '').replace(/^0/, '44');
  const matches: SQL[] = [ilike(customers.name, `%${literal(text)}%`)];
  if (digits.length >= 3) matches.push(ilike(customers.phone, `%${digits}%`));

  return tx
    .select({ id: customers.id, name: customers.name, phone: customers.phone })
    .from(customers)
    .where(and(eq(customers.workspaceId, workspaceId), or(...matches)))
    .orderBy(asc(customers.name))
    .limit(RESULTS);
}
