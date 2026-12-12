import { and, asc, eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { services } from '@/shared/lib/db/schema';

/** Every service the practice offers, for the booking form. Patients are searched as you type. */
export async function loadBookingOptions(tx: Tx, workspaceId: string) {
  const serviceList = await tx
    .select({
      id: services.id,
      name: services.name,
      durationMin: services.durationMin,
      bufferMin: services.bufferMin,
    })
    .from(services)
    .where(eq(services.workspaceId, workspaceId))
    .orderBy(asc(services.name));
  return { services: serviceList };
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
