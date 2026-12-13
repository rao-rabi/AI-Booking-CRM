import { and, asc, desc, eq, like, or, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { accessRequests, members, workspaces } from '@/shared/lib/db/schema';
import type { WeeklyHours } from '@/shared/lib/db/schema/columns';
import { firstFreeSlug, slugFor } from '@/shared/lib/workspace/booking-slug';

type RequestStatus = 'pending' | 'approved' | 'rejected';

export type AccessRequest = {
  id: string;
  userId: string;
  fullName: string;
  practiceName: string;
  email: string;
  status: RequestStatus;
  decisionNote: string | null;
  createdAt: Date;
  decidedAt: Date | null;
};

const weekday = [{ opens: '09:00', closes: '17:30' }];
// A typical UK practice week; the owner changes it in Settings on day one.
const STARTER_HOURS: WeeklyHours = {
  mon: weekday,
  tue: weekday,
  wed: weekday,
  thu: weekday,
  fri: weekday,
};

const columns = {
  id: accessRequests.id,
  userId: accessRequests.userId,
  fullName: accessRequests.fullName,
  practiceName: accessRequests.practiceName,
  email: accessRequests.email,
  status: accessRequests.status,
  decisionNote: accessRequests.decisionNote,
  createdAt: accessRequests.createdAt,
  decidedAt: accessRequests.decidedAt,
};

/** Requests in one state: waiting ones oldest first, decided ones newest first. */
export async function listRequests(tx: Tx, status: RequestStatus): Promise<AccessRequest[]> {
  return tx
    .select(columns)
    .from(accessRequests)
    .where(eq(accessRequests.status, status))
    .orderBy(status === 'pending' ? asc(accessRequests.createdAt) : desc(accessRequests.decidedAt))
    .limit(200);
}

/** The request if it is still waiting, locked so two admins can't decide it at once. */
export async function lockPending(tx: Tx, id: string): Promise<AccessRequest | null> {
  const [row] = await tx
    .select(columns)
    .from(accessRequests)
    .where(and(eq(accessRequests.id, id), eq(accessRequests.status, 'pending')))
    .for('update');
  return row ?? null;
}

/** An address no other practice uses, so the booking page works from day one. */
async function freeSlugFor(tx: Tx, name: string) {
  const base = slugFor(name);
  const taken = await tx
    .select({ slug: workspaces.slug })
    .from(workspaces)
    .where(or(eq(workspaces.slug, base), like(workspaces.slug, `${base}-%`)));
  return firstFreeSlug(
    base,
    taken.flatMap((row) => (row.slug ? [row.slug] : [])),
  );
}

/** A new, empty practice with the applicant as its owner and a booking address. */
export async function createPractice(tx: Tx, name: string, ownerId: string): Promise<string> {
  const [workspace] = await tx
    .insert(workspaces)
    .values({ name, openingHours: STARTER_HOURS, slug: await freeSlugFor(tx, name) })
    .returning({ id: workspaces.id });
  await tx.insert(members).values({ workspaceId: workspace!.id, userId: ownerId, role: 'owner' });
  return workspace!.id;
}

type Decision = { adminId: string } & (
  { status: 'approved'; workspaceId: string } | { status: 'rejected'; note: string }
);

export async function recordDecision(tx: Tx, id: string, decision: Decision) {
  await tx
    .update(accessRequests)
    .set({
      status: decision.status,
      decidedBy: decision.adminId,
      decidedAt: sql`now()`,
      ...(decision.status === 'approved'
        ? { workspaceId: decision.workspaceId }
        : { decisionNote: decision.note }),
    })
    .where(eq(accessRequests.id, id));
}
