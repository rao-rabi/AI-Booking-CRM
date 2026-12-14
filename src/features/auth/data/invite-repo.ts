import { and, eq, gt, isNull } from 'drizzle-orm';

import type { Db, Tx } from '@/shared/lib/db/client';
import { invites, members, workspaces } from '@/shared/lib/db/schema';

/*
 * Server connection: the person opening an invite isn't a member of the practice yet.
 * The token hash is the key, so only someone holding the link can find or use it.
 */

export type OpenInvite = {
  id: string;
  workspaceId: string;
  email: string;
  role: 'clinician' | 'nurse' | 'receptionist';
  practiceName: string;
};

const stillOpen = (now: Date) =>
  and(isNull(invites.acceptedAt), isNull(invites.revokedAt), gt(invites.expiresAt, now));

export async function findOpenInvite(
  db: Db | Tx,
  tokenHash: string,
  now: Date,
): Promise<OpenInvite | null> {
  const [invite] = await db
    .select({
      id: invites.id,
      workspaceId: invites.workspaceId,
      email: invites.email,
      role: invites.role,
      practiceName: workspaces.name,
    })
    .from(invites)
    .innerJoin(workspaces, eq(workspaces.id, invites.workspaceId))
    .where(and(eq(invites.tokenHash, tokenHash), stillOpen(now)));
  // The table refuses owner invites, so this only narrows the type.
  if (!invite || invite.role === 'owner') return null;
  return { ...invite, role: invite.role };
}

/** Uses the invite and adds the member together; false when someone else used it first. */
export async function joinPractice(
  db: Db | Tx,
  join: { invite: OpenInvite; userId: string; displayName: string | null },
  now: Date,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const used = await tx
      .update(invites)
      .set({ acceptedAt: now })
      .where(and(eq(invites.id, join.invite.id), stillOpen(now)))
      .returning({ id: invites.id });
    if (used.length === 0) return false;
    await tx.insert(members).values({
      workspaceId: join.invite.workspaceId,
      userId: join.userId,
      role: join.invite.role,
      displayName: join.displayName,
    });
    return true;
  });
}
