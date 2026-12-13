import { and, eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { customers } from '@/shared/lib/db/schema';

import { lastVisitSql } from './patient-filters';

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
  dueRecall: boolean;
  missed: boolean;
  archived: boolean;
};

export type PatientDetails = Pick<PatientRow, 'id' | 'name' | 'phone' | 'email' | 'patientType'> & {
  dateOfBirth: string | null;
  nhsNumber: string | null;
  recallMonths: number | null;
  archivedAt: Date | null;
  lastTreatedAt: Date | null;
  createdAt: Date;
};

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
      recallMonths: customers.recallMonths,
      archivedAt: customers.archivedAt,
      lastTreatedAt: lastVisitSql.mapWith((v: string | null) => (v ? new Date(v) : null)),
      createdAt: customers.createdAt,
    })
    .from(customers)
    .where(and(eq(customers.workspaceId, workspaceId), eq(customers.id, id)));
  return row ?? null;
}

export type DetailsChange = Pick<
  PatientDetails,
  'patientType' | 'dateOfBirth' | 'nhsNumber' | 'recallMonths'
>;

export async function saveDetails(tx: Tx, workspaceId: string, id: string, change: DetailsChange) {
  const updated = await tx
    .update(customers)
    .set(change)
    .where(and(eq(customers.workspaceId, workspaceId), eq(customers.id, id)))
    .returning({ id: customers.id });
  return updated.length === 1;
}
