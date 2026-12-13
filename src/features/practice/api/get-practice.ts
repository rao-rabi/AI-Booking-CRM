import { can } from '@/shared/lib/security/permissions';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadNhsCharges, loadServices, loadTeam } from '../data/practice-repo';

/** The team, read as the signed-in member; only owners may edit. */
export async function getTeam() {
  const member = await requireMember();
  const team = await withRls(getDb(), member.userId, (tx) => loadTeam(tx, member.workspaceId));
  return { team, canEdit: can(member.role, 'practice.manage') };
}

/** Treatments and NHS charges, read as the signed-in member; only owners may edit. */
export async function getServices() {
  const member = await requireMember();
  const [services, nhsCharges] = await withRls(getDb(), member.userId, (tx) =>
    Promise.all([loadServices(tx, member.workspaceId), loadNhsCharges(tx, member.workspaceId)]),
  );
  return { services, nhsCharges, canEdit: can(member.role, 'practice.manage') };
}
