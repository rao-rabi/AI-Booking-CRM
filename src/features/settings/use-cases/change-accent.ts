import { can } from '@/shared/lib/security/permissions';
import type { Member } from '@/shared/lib/security/membership';

import type { Accent } from '../data/appearance';

export type ChangeAccentResult = 'saved' | 'not_owner' | 'not_saved';

type Deps = { save: (workspaceId: string, accent: Accent) => Promise<boolean> };

/**
 * The practice's accent colour is the owner's choice. The database enforces this too;
 * checking first gives staff a clear answer instead of a silent no-op.
 */
export async function changeAccent(
  deps: Deps,
  member: Member,
  accent: Accent,
): Promise<ChangeAccentResult> {
  if (!can(member.role, 'practice.manage')) return 'not_owner';
  return (await deps.save(member.workspaceId, accent)) ? 'saved' : 'not_saved';
}
