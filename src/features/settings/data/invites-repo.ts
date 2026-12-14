import { and, desc, eq, gt, isNull } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { invites } from '@/shared/lib/db/schema';

import type { INVITE_ROLES } from './team-schema';

type InviteRole = (typeof INVITE_ROLES)[number];

/** Under RLS: only the practice owner sees, creates or revokes its invites. */

const open = (workspaceId: string, now: Date) =>
  and(
    eq(invites.workspaceId, workspaceId),
    isNull(invites.acceptedAt),
    isNull(invites.revokedAt),
    gt(invites.expiresAt, now),
  );

export async function createInvite(
  tx: Tx,
  invite: {
    workspaceId: string;
    email: string;
    role: InviteRole;
    tokenHash: string;
    invitedBy: string;
    expiresAt: Date;
  },
) {
  await tx.insert(invites).values(invite);
}

export async function listOpenInvites(tx: Tx, workspaceId: string, now: Date) {
  return tx
    .select({
      id: invites.id,
      email: invites.email,
      role: invites.role,
      expiresAt: invites.expiresAt,
    })
    .from(invites)
    .where(open(workspaceId, now))
    .orderBy(desc(invites.createdAt));
}

/** By id, or every open invite for an address, so only the newest link for it works. */
export async function revokeInvites(
  tx: Tx,
  workspaceId: string,
  now: Date,
  target: { id: string } | { email: string },
) {
  await tx
    .update(invites)
    .set({ revokedAt: now })
    .where(
      and(
        open(workspaceId, now),
        'id' in target ? eq(invites.id, target.id) : eq(invites.email, target.email),
      ),
    );
}
