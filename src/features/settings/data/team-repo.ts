import { and, asc, count, eq } from 'drizzle-orm';
import { authUsers } from 'drizzle-orm/supabase';

import type { Db, Tx } from '@/shared/lib/db/client';
import { members } from '@/shared/lib/db/schema';
import type { MemberRole } from '@/shared/lib/security/permissions';

/*
 * Runs with the server connection, after the caller has checked the person is a member
 * (and, for changes, the owner). Members can't change roles under RLS on purpose: a
 * column grant on role would also let anyone promote themselves.
 */

export type TeamMember = {
  id: string;
  userId: string;
  role: MemberRole;
  name: string | null;
  jobTitle: string | null;
  email: string | null;
};

const inPractice = (workspaceId: string, memberId: string) =>
  and(eq(members.workspaceId, workspaceId), eq(members.id, memberId));

export async function listTeam(db: Db | Tx, workspaceId: string): Promise<TeamMember[]> {
  return db
    .select({
      id: members.id,
      userId: members.userId,
      role: members.role,
      name: members.displayName,
      jobTitle: members.jobTitle,
      email: authUsers.email,
    })
    .from(members)
    .innerJoin(authUsers, eq(authUsers.id, members.userId))
    .where(eq(members.workspaceId, workspaceId))
    .orderBy(asc(members.createdAt));
}

export async function findMember(db: Db | Tx, workspaceId: string, memberId: string) {
  const [member] = await db
    .select({ id: members.id, role: members.role })
    .from(members)
    .where(inPractice(workspaceId, memberId));
  return member ?? null;
}

export async function countOwners(db: Db | Tx, workspaceId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(members)
    .where(and(eq(members.workspaceId, workspaceId), eq(members.role, 'owner')));
  return row?.total ?? 0;
}

export async function setRole(
  db: Db | Tx,
  workspaceId: string,
  memberId: string,
  role: MemberRole,
) {
  await db.update(members).set({ role }).where(inPractice(workspaceId, memberId));
}

export async function deleteMember(db: Db | Tx, workspaceId: string, memberId: string) {
  await db.delete(members).where(inPractice(workspaceId, memberId));
}
