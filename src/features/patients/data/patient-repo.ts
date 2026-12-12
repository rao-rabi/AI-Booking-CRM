import { and, asc, count, eq, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { patientMatches } from '@/shared/lib/db/patient-match';
import { customers } from '@/shared/lib/db/schema';

export type PatientType = 'nhs' | 'private' | 'plan';

export type PatientRow = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  patientType: PatientType;
  lastVisit: Date | null;
  nextVisit: Date | null;
  allergyCount: number;
};

export type PatientDetails = Omit<PatientRow, 'lastVisit' | 'nextVisit' | 'allergyCount'> & {
  dateOfBirth: string | null;
  nhsNumber: string | null;
  createdAt: Date;
};

export const PAGE_SIZE = 25;

// Qualified by hand: in a single-table select Drizzle leaves columns unqualified, which
// inside these subqueries would bind to the inner table instead of the patient.
const patientId = sql.raw('"customers"."id"');

const visit = (when: 'last' | 'next') =>
  when === 'last'
    ? sql<Date | null>`(select max(b.starts_at) from bookings b
        where b.customer_id = ${patientId} and b.status = 'completed')`
    : sql<Date | null>`(select min(b.starts_at) from bookings b
        where b.customer_id = ${patientId} and b.starts_at > now()
          and b.status in ('pending', 'confirmed'))`;

/** One page of patients, by name, optionally narrowed by a name or phone search. */
export async function listPatients(tx: Tx, workspaceId: string, query: string, page: number) {
  const where = and(
    eq(customers.workspaceId, workspaceId),
    query ? patientMatches(query) : undefined,
  );
  const [rows, [total]] = await Promise.all([
    tx
      .select({
        id: customers.id,
        name: customers.name,
        phone: customers.phone,
        email: customers.email,
        patientType: customers.patientType,
        lastVisit: visit('last').mapWith((v) => (v ? new Date(v) : null)),
        nextVisit: visit('next').mapWith((v) => (v ? new Date(v) : null)),
        allergyCount: sql<number>`(select count(*) from allergies a where a.customer_id = ${patientId})::int`,
      })
      .from(customers)
      .where(where)
      .orderBy(asc(customers.name))
      .limit(PAGE_SIZE)
      .offset(page * PAGE_SIZE),
    tx.select({ total: count() }).from(customers).where(where),
  ]);
  return { rows: rows satisfies PatientRow[], total: total?.total ?? 0 };
}

export async function loadPatientDetails(
  tx: Tx,
  workspaceId: string,
  id: string,
): Promise<PatientDetails | null> {
  const [row] = await tx
    .select({
      id: customers.id,
      name: customers.name,
      phone: customers.phone,
      email: customers.email,
      patientType: customers.patientType,
      dateOfBirth: customers.dateOfBirth,
      nhsNumber: customers.nhsNumber,
      createdAt: customers.createdAt,
    })
    .from(customers)
    .where(and(eq(customers.workspaceId, workspaceId), eq(customers.id, id)));
  return row ?? null;
}

export type DetailsChange = Pick<PatientDetails, 'patientType' | 'dateOfBirth' | 'nhsNumber'>;

export async function saveDetails(tx: Tx, workspaceId: string, id: string, change: DetailsChange) {
  const updated = await tx
    .update(customers)
    .set(change)
    .where(and(eq(customers.workspaceId, workspaceId), eq(customers.id, id)))
    .returning({ id: customers.id });
  return updated.length === 1;
}
