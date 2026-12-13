import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { can } from '@/shared/lib/security/permissions';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadPracticeSettings } from '../data/practice-details-repo';

/** The practice's details and hours, and whether this person may change them. */
export async function getPracticeSettings() {
  const member = await requireMember();
  const practice = await withRls(getDb(), member.userId, (tx) =>
    loadPracticeSettings(tx, member.workspaceId),
  );
  if (!practice) throw new Error('Workspace not found for member.');
  return { practice, canEdit: can(member.role, 'practice.manage') };
}
