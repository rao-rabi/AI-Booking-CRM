import { and, asc, desc, eq, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { accessRequests, members, workspaces } from '@/shared/lib/db/schema';
import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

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

/** A new, empty practice with the applicant as its owner. */
export async function createPractice(tx: Tx, name: string, ownerId: string): Promise<string> {
  const [workspace] = await tx
    .insert(workspaces)
    .values({ name, openingHours: STARTER_HOURS })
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
