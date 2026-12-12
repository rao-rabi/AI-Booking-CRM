import { and, asc, eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { customers, services } from '@/shared/lib/db/schema';

export type PatientOption = { id: string; name: string; phone: string | null };

// Enough for a single-site practice's active list; patient search arrives with the Patients screen.
const PATIENT_LIMIT = 2000;

/** What the booking form offers: every service and the practice's patients by name. */
export async function loadBookingOptions(tx: Tx, workspaceId: string) {
  const [serviceList, patientList] = await Promise.all([
    tx
      .select({
        id: services.id,
        name: services.name,
        durationMin: services.durationMin,
        bufferMin: services.bufferMin,
      })
      .from(services)
      .where(eq(services.workspaceId, workspaceId))
      .orderBy(asc(services.name)),
    tx
      .select({ id: customers.id, name: customers.name, phone: customers.phone })
      .from(customers)
      .where(eq(customers.workspaceId, workspaceId))
      .orderBy(asc(customers.name))
      .limit(PATIENT_LIMIT),
  ]);
  return { services: serviceList, patients: patientList };
}

export type BookingOptions = Awaited<ReturnType<typeof loadBookingOptions>>;

/** One service's length, for working out free times. */
export async function loadService(tx: Tx, workspaceId: string, serviceId: string) {
  const [service] = await tx
    .select({ durationMin: services.durationMin, bufferMin: services.bufferMin })
    .from(services)
    .where(and(eq(services.id, serviceId), eq(services.workspaceId, workspaceId)));
  return service ?? null;
}
