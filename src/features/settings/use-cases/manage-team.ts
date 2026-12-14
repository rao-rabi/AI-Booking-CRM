import type { MemberRole } from '@/shared/lib/security/permissions';

export type TeamChange = 'saved' | 'not_owner' | 'yourself' | 'last_owner' | 'not_found';

type Actor = { memberId: string; canManage: boolean };
type Target = { id: string; role: MemberRole } | null;

/**
 * The rules for changing who is in the practice. Owners only; nobody changes their own
 * access (another owner must), so a practice can never lock itself out.
 */
function check(actor: Actor, target: Target, owners: number): TeamChange | null {
  if (!actor.canManage) return 'not_owner';
  if (!target) return 'not_found';
  if (target.id === actor.memberId) return 'yourself';
  if (target.role === 'owner' && owners <= 1) return 'last_owner';
  return null;
}

type Deps = { target: () => Promise<Target>; owners: () => Promise<number> };

export async function changeRole(
  actor: Actor,
  role: MemberRole,
  deps: Deps & { save: (role: MemberRole) => Promise<void> },
): Promise<TeamChange> {
  const target = await deps.target();
  // Promoting someone to owner never lowers the owner count, so only demotions are checked.
  const owners = role === 'owner' ? Infinity : await deps.owners();
  const refused = check(actor, target, owners);
  if (refused) return refused;
  await deps.save(role);
  return 'saved';
}

export async function removeMember(
  actor: Actor,
  deps: Deps & { remove: () => Promise<void> },
): Promise<TeamChange> {
  const refused = check(actor, await deps.target(), await deps.owners());
  if (refused) return refused;
  await deps.remove();
  return 'saved';
}
