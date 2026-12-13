import { and, count, eq, gt, isNotNull, sql } from 'drizzle-orm';

import { getDb } from '@/shared/lib/db/db';
import { bookings, customers } from '@/shared/lib/db/schema';

type Details = { name: string; phone: string; email: string };

/**
 * The patient a request belongs to, matched on phone, then email, else created. An
 * existing record is never changed from the public page: anyone can type any name.
 */
async function findExisting(workspaceId: string, details: Details) {
  const db = getDb();
  const inPractice = eq(customers.workspaceId, workspaceId);
  const [byPhone] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(and(inPractice, eq(customers.phone, details.phone)));
  if (byPhone) return byPhone.id;
  const [byEmail] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(and(inPractice, sql`lower(${customers.email}) = ${details.email}`));
  return byEmail?.id ?? null;
}

export async function findOrCreatePatient(workspaceId: string, details: Details): Promise<string> {
  const existing = await findExisting(workspaceId, details);
  if (existing) {
    // A patient who left and books again is back: only the archive flag changes.
    await getDb()
      .update(customers)
      .set({ archivedAt: null })
      .where(and(eq(customers.id, existing), isNotNull(customers.archivedAt)));
    return existing;
  }
  const [created] = await getDb()
    .insert(customers)
    .values({ workspaceId, ...details })
    .onConflictDoNothing()
    .returning({ id: customers.id });
  if (created) return created.id;
  // A parallel request created them first: use that record.
  const raced = await findExisting(workspaceId, details);
  if (!raced) throw new Error('The patient could not be matched or created.');
  return raced;
}

/** Unconfirmed public bookings still holding a slot for this patient. */
export async function countPendingHolds(workspaceId: string, customerId: string, since: Date) {
  const [row] = await getDb()
    .select({ total: count() })
    .from(bookings)
    .where(
      and(
        eq(bookings.workspaceId, workspaceId),
        eq(bookings.customerId, customerId),
        eq(bookings.status, 'pending'),
        gt(bookings.createdAt, since),
      ),
    );
  return row?.total ?? 0;
}
