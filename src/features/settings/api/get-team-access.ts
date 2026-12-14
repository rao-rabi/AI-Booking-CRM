import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { can } from '@/shared/lib/security/permissions';
import { requireMember } from '@/shared/lib/security/require-member';
import { ukDate } from '@/shared/lib/time/format';
import { localDate } from '@/shared/lib/time/zoned';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

import { listOpenInvites } from '../data/invites-repo';
import { listTeam } from '../data/team-repo';

/** Everyone in the practice, and for the owner the invites still waiting. */
export async function getTeamAccess() {
  const member = await requireMember();
  const canEdit = can(member.role, 'practice.manage');
  const [team, open, practice] = await Promise.all([
    listTeam(getDb(), member.workspaceId),
    canEdit
      ? withRls(getDb(), member.userId, (tx) => listOpenInvites(tx, member.workspaceId, new Date()))
      : Promise.resolve([]),
    getWorkspaceSummary(member),
  ]);
  const invites = open.map(({ expiresAt, ...invite }) => ({
    ...invite,
    expires: ukDate(localDate(expiresAt, practice.timeZone)),
  }));
  return { team, invites, canEdit, myUserId: member.userId };
}
