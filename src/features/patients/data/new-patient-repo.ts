import { and, eq, or, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { customers } from '@/shared/lib/db/schema';

export type NewPatient = { name: string; phone: string | null; email: string | null };

/** A patient with this phone or email, so the same person is never added twice. */
export async function findByContact(tx: Tx, workspaceId: string, patient: NewPatient) {
  const matches = [
    patient.phone ? eq(customers.phone, patient.phone) : undefined,
    patient.email ? sql`lower(${customers.email}) = ${patient.email}` : undefined,
  ].filter((match) => match !== undefined);
  if (matches.length === 0) return null;
  const [found] = await tx
    .select({ id: customers.id, name: customers.name })
    .from(customers)
    .where(and(eq(customers.workspaceId, workspaceId), or(...matches)))
    .limit(1);
  return found ?? null;
}

export async function insertPatient(tx: Tx, workspaceId: string, patient: NewPatient) {
  const [row] = await tx
    .insert(customers)
    .values({ workspaceId, ...patient })
    .returning({ id: customers.id });
  if (!row) throw new Error('The patient was not created.');
  return row.id;
}
