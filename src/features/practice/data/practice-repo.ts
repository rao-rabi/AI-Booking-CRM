import { and, asc, eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { services, staff, workspaces, type NhsCharges } from '@/shared/lib/db/schema';
import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

export type ClinicianRole = 'dentist' | 'hygienist' | 'therapist';
export type Clinician = {
  id: string;
  name: string;
  colour: string;
  role: ClinicianRole;
  gdcNumber: string | null;
  workingHours: WeeklyHours;
};
export type Service = {
  id: string;
  name: string;
  durationMin: number;
  bufferMin: number;
  pricePence: number;
};
export type { NhsCharges };

export async function loadTeam(tx: Tx, workspaceId: string): Promise<Clinician[]> {
  return tx
    .select({
      id: staff.id,
      name: staff.name,
      colour: staff.colour,
      role: staff.role,
      gdcNumber: staff.gdcNumber,
      workingHours: staff.workingHours,
    })
    .from(staff)
    .where(eq(staff.workspaceId, workspaceId))
    .orderBy(asc(staff.createdAt), asc(staff.name));
}

export async function loadServices(tx: Tx, workspaceId: string): Promise<Service[]> {
  return tx
    .select({
      id: services.id,
      name: services.name,
      durationMin: services.durationMin,
      bufferMin: services.bufferMin,
      pricePence: services.pricePence,
    })
    .from(services)
    .where(eq(services.workspaceId, workspaceId))
    .orderBy(asc(services.name));
}

export async function loadNhsCharges(tx: Tx, workspaceId: string): Promise<NhsCharges | null> {
  const [row] = await tx
    .select({ charges: workspaces.nhsCharges })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId));
  return row?.charges ?? null;
}

/** Adds a clinician, or updates one when an id is given. False when nothing matched. */
export async function saveClinician(
  tx: Tx,
  workspaceId: string,
  clinician: Omit<Clinician, 'id'> & { id: string | null },
) {
  const { id, ...fields } = clinician;
  if (!id) {
    await tx.insert(staff).values({ workspaceId, ...fields });
    return true;
  }
  const updated = await tx
    .update(staff)
    .set(fields)
    .where(and(eq(staff.workspaceId, workspaceId), eq(staff.id, id)))
    .returning({ id: staff.id });
  return updated.length === 1;
}

export async function saveService(
  tx: Tx,
  workspaceId: string,
  service: Omit<Service, 'id'> & { id: string | null },
) {
  const { id, ...fields } = service;
  if (!id) {
    await tx.insert(services).values({ workspaceId, ...fields });
    return true;
  }
  const updated = await tx
    .update(services)
    .set(fields)
    .where(and(eq(services.workspaceId, workspaceId), eq(services.id, id)))
    .returning({ id: services.id });
  return updated.length === 1;
}

export async function saveNhsCharges(tx: Tx, workspaceId: string, charges: NhsCharges) {
  const updated = await tx
    .update(workspaces)
    .set({ nhsCharges: charges })
    .where(eq(workspaces.id, workspaceId))
    .returning({ id: workspaces.id });
  return updated.length === 1;
}
