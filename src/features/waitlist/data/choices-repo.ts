import { and, asc, eq, isNull } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { customers, services, staff } from '@/shared/lib/db/schema';

export type Option = { id: string; name: string };

/** Treatments and clinicians to choose from when adding someone to the list. */
export async function loadChoices(tx: Tx, workspaceId: string) {
  const [treatments, clinicians] = await Promise.all([
    tx
      .select({ id: services.id, name: services.name })
      .from(services)
      .where(eq(services.workspaceId, workspaceId))
      .orderBy(asc(services.name)),
    tx
      .select({ id: staff.id, name: staff.name })
      .from(staff)
      .where(eq(staff.workspaceId, workspaceId))
      .orderBy(asc(staff.name)),
  ]);
  return { treatments, clinicians };
}

/** The patient being added, if they are this practice's and not archived. */
export async function findPatient(tx: Tx, workspaceId: string, id: string) {
  const [row] = await tx
    .select({ id: customers.id, name: customers.name })
    .from(customers)
    .where(
      and(
        eq(customers.workspaceId, workspaceId),
        eq(customers.id, id),
        isNull(customers.archivedAt),
      ),
    );
  return row ?? null;
}
