import { and, eq, gt, inArray, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { bookings, customers } from '@/shared/lib/db/schema';

/** Whether the patient has a pending or confirmed appointment still to come. */
export async function hasUpcoming(tx: Tx, workspaceId: string, customerId: string) {
  const [row] = await tx
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.workspaceId, workspaceId),
        eq(bookings.customerId, customerId),
        gt(bookings.startsAt, sql`now()`),
        inArray(bookings.status, ['pending', 'confirmed']),
      ),
    )
    .limit(1);
  return row !== undefined;
}

/** Archives or restores a patient. False when the patient is not this practice's. */
export async function setArchived(
  tx: Tx,
  workspaceId: string,
  customerId: string,
  archived: boolean,
): Promise<boolean> {
  const updated = await tx
    .update(customers)
    .set({ archivedAt: archived ? sql`now()` : null })
    .where(and(eq(customers.workspaceId, workspaceId), eq(customers.id, customerId)))
    .returning({ id: customers.id });
  // A database trigger logs who archived or restored the patient.
  return updated.length === 1;
}
