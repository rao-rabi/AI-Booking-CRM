import { eq } from 'drizzle-orm';

import { getDb } from '../db/db';
import { members } from '../db/schema';

export type Member = { userId: string; workspaceId: string; role: 'owner' | 'staff' };
export type SignedInMember = Member & { email: string };

export async function findMembership(userId: string): Promise<Member | null> {
  const [member] = await getDb()
    .select({ userId: members.userId, workspaceId: members.workspaceId, role: members.role })
    .from(members)
    .where(eq(members.userId, userId))
    .limit(1);
  return member ?? null;
}
