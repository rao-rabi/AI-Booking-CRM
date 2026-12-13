import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadProfile } from '../data/profile-repo';

/** The signed-in person's own profile, with the email they sign in with. */
export async function getProfile() {
  const member = await requireMember();
  const profile = await withRls(getDb(), member.userId, (tx) =>
    loadProfile(tx, member.workspaceId, member.userId),
  );
  return {
    profile: profile ?? { displayName: '', jobTitle: null },
    email: member.email,
    role: member.role,
  };
}
