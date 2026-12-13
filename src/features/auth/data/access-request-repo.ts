import { eq } from 'drizzle-orm';

import type { Db, Tx } from '@/shared/lib/db/client';
import { accessRequests } from '@/shared/lib/db/schema';

export type NewAccessRequest = {
  userId: string;
  fullName: string;
  practiceName: string;
  email: string;
};

export type OwnAccessRequest = {
  status: 'pending' | 'approved' | 'rejected';
  fullName: string;
  practiceName: string;
  decisionNote: string | null;
  createdAt: Date;
};

/**
 * Written over the server's own connection: a new account may not be signed in yet,
 * and nobody may write requests from the browser. One request per account.
 */
export async function insertAccessRequest(db: Db | Tx, request: NewAccessRequest) {
  await db.insert(accessRequests).values(request).onConflictDoNothing({
    target: accessRequests.userId,
  });
}

/** The signed-in person's own request, read under their row-level security. */
export async function findOwnRequest(tx: Tx, userId: string): Promise<OwnAccessRequest | null> {
  const [row] = await tx
    .select({
      status: accessRequests.status,
      fullName: accessRequests.fullName,
      practiceName: accessRequests.practiceName,
      decisionNote: accessRequests.decisionNote,
      createdAt: accessRequests.createdAt,
    })
    .from(accessRequests)
    .where(eq(accessRequests.userId, userId));
  return row ?? null;
}
