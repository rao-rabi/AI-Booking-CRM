import { and, asc, eq, isNull } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import type { Tx } from '@/shared/lib/db/client';
import { customers, services, staff, waitlistEntries } from '@/shared/lib/db/schema';

import type { PartOfDay, WaitlistEntry } from './types';

const wanted = alias(staff, 'wanted');

/** Patients still waiting, with the treatment they want, oldest first. */
export async function listEntries(tx: Tx, workspaceId: string): Promise<WaitlistEntry[]> {
  return tx
    .select({
      id: waitlistEntries.id,
      customerId: waitlistEntries.customerId,
      name: customers.name,
      phone: customers.phone,
      serviceId: waitlistEntries.serviceId,
      serviceName: services.name,
      durationMin: services.durationMin,
      bufferMin: services.bufferMin,
      staffId: waitlistEntries.staffId,
      staffName: wanted.name,
      partOfDay: waitlistEntries.partOfDay,
      note: waitlistEntries.note,
      createdAt: waitlistEntries.createdAt,
    })
    .from(waitlistEntries)
    .innerJoin(customers, eq(customers.id, waitlistEntries.customerId))
    .innerJoin(services, eq(services.id, waitlistEntries.serviceId))
    .leftJoin(wanted, eq(wanted.id, waitlistEntries.staffId))
    .where(
      and(
        eq(waitlistEntries.workspaceId, workspaceId),
        eq(waitlistEntries.status, 'waiting'),
        isNull(customers.archivedAt),
      ),
    )
    .orderBy(asc(waitlistEntries.createdAt))
    .limit(200);
}

export type NewEntry = {
  customerId: string;
  serviceId: string;
  staffId: string | null;
  partOfDay: PartOfDay;
  note: string;
};

export async function addEntry(tx: Tx, workspaceId: string, entry: NewEntry) {
  await tx.insert(waitlistEntries).values({ workspaceId, ...entry });
}

/** Marks a waiting entry booked or removed. False when there is no such waiting entry. */
export async function closeEntry(
  tx: Tx,
  workspaceId: string,
  id: string,
  status: 'booked' | 'removed',
): Promise<boolean> {
  const updated = await tx
    .update(waitlistEntries)
    .set({ status })
    .where(
      and(
        eq(waitlistEntries.workspaceId, workspaceId),
        eq(waitlistEntries.id, id),
        eq(waitlistEntries.status, 'waiting'),
      ),
    )
    .returning({ id: waitlistEntries.id });
  return updated.length === 1;
}

/** The waiting entry, if it is still waiting: what a gap is being filled for. */
export async function findEntry(tx: Tx, workspaceId: string, id: string) {
  const [row] = await tx
    .select({ customerId: waitlistEntries.customerId, serviceId: waitlistEntries.serviceId })
    .from(waitlistEntries)
    .where(
      and(
        eq(waitlistEntries.workspaceId, workspaceId),
        eq(waitlistEntries.id, id),
        eq(waitlistEntries.status, 'waiting'),
      ),
    );
  return row ?? null;
}
