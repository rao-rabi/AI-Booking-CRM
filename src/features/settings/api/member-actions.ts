'use server';

import { revalidatePath } from 'next/cache';

import { getDb } from '@/shared/lib/db/db';
import { can } from '@/shared/lib/security/permissions';
import type { SignedInMember } from '@/shared/lib/security/membership';
import { requireMember } from '@/shared/lib/security/require-member';

import { countOwners, deleteMember, findMember, listTeam, setRole } from '../data/team-repo';
import { memberIdSchema, roleChangeSchema } from '../data/team-schema';
import { changeRole, removeMember, type TeamChange } from '../use-cases/manage-team';

export type TeamResult = { ok: true } | { ok: false; message: string };

const MESSAGES: Record<Exclude<TeamChange, 'saved'>, string> = {
  not_owner: 'Only the practice owner can change the team.',
  yourself: 'You can’t change your own access. Ask another owner.',
  last_owner: 'A practice needs at least one owner. Make someone else an owner first.',
  not_found: 'That person is no longer in the practice. Refresh to see the latest.',
};

async function actorFor(member: SignedInMember) {
  const team = await listTeam(getDb(), member.workspaceId);
  const me = team.find((m) => m.userId === member.userId);
  return { memberId: me?.id ?? '', canManage: can(member.role, 'practice.manage') };
}

function done(outcome: TeamChange): TeamResult {
  if (outcome !== 'saved') return { ok: false, message: MESSAGES[outcome] };
  revalidatePath('/settings/team');
  return { ok: true };
}

export async function changeRoleAction(raw: unknown): Promise<TeamResult> {
  const member = await requireMember();
  const parsed = roleChangeSchema.safeParse(raw);
  if (!parsed.success) return done('not_found');
  const { memberId, role } = parsed.data;
  const db = getDb();
  return done(
    await changeRole(await actorFor(member), role, {
      target: () => findMember(db, member.workspaceId, memberId),
      owners: () => countOwners(db, member.workspaceId),
      save: (newRole) => setRole(db, member.workspaceId, memberId, newRole),
    }),
  );
}

export async function removeMemberAction(raw: unknown): Promise<TeamResult> {
  const member = await requireMember();
  const memberId = memberIdSchema.safeParse(raw);
  if (!memberId.success) return done('not_found');
  const db = getDb();
  return done(
    await removeMember(await actorFor(member), {
      target: () => findMember(db, member.workspaceId, memberId.data),
      owners: () => countOwners(db, member.workspaceId),
      remove: () => deleteMember(db, member.workspaceId, memberId.data),
    }),
  );
}
