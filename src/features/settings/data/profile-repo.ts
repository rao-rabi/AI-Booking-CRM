import { and, eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { members } from '@/shared/lib/db/schema';

import type { Profile } from './profile';

const mine = (workspaceId: string, userId: string) =>
  and(eq(members.workspaceId, workspaceId), eq(members.userId, userId));

export async function loadProfile(
  tx: Tx,
  workspaceId: string,
  userId: string,
): Promise<Profile | null> {
  const [row] = await tx
    .select({ displayName: members.displayName, jobTitle: members.jobTitle })
    .from(members)
    .where(mine(workspaceId, userId));
  return row ? { displayName: row.displayName ?? '', jobTitle: row.jobTitle } : null;
}

export async function saveProfile(tx: Tx, workspaceId: string, userId: string, profile: Profile) {
  const updated = await tx
    .update(members)
    .set(profile)
    .where(mine(workspaceId, userId))
    .returning({ id: members.id });
  return updated.length > 0;
}
