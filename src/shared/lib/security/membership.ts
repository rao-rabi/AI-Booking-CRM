import type { MemberRole } from './permissions';
import { eq } from 'drizzle-orm';
import { cache } from 'react';

import { getDb } from '../db/db';
import { members } from '../db/schema';

export type Member = {
  userId: string;
  workspaceId: string;
  role: MemberRole;
  displayName?: string | null;
};
export type SignedInMember = Member & { email: string };

/** Cached per request: the layout and the page both ask. */
export const findMembership = cache(async (userId: string): Promise<Member | null> => {
  const [member] = await getDb()
    .select({
      userId: members.userId,
      workspaceId: members.workspaceId,
      role: members.role,
      displayName: members.displayName,
    })
    .from(members)
    .where(eq(members.userId, userId))
    .limit(1);
  return member ?? null;
});
