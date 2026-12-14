import { findMembership } from '@/shared/lib/security/membership';
import { ROLE_LABELS } from '@/shared/lib/security/permissions';
import { getSessionUser } from '@/shared/lib/security/require-member';

import { whyCannotJoin } from '../use-cases/accept-invite';
import { loadInvite } from './load-invite';

export type InviteView =
  | { kind: 'expired' }
  | {
      kind: 'new' | 'join' | 'wrong_email' | 'already_member';
      practiceName: string;
      email: string;
      role: string;
      signedInAs: string | null;
    };

/** What the invite page shows: who it's for, and what this visitor can do with it. */
export async function getInviteView(token: string): Promise<InviteView> {
  const invite = await loadInvite(token);
  if (!invite) return { kind: 'expired' };
  const user = await getSessionUser();
  const details = {
    practiceName: invite.practiceName,
    email: invite.email,
    role: ROLE_LABELS[invite.role].toLowerCase(),
    signedInAs: user?.email ?? null,
  };
  if (!user) return { kind: 'new', ...details };
  const hasPractice = (await findMembership(user.userId)) !== null;
  return { kind: whyCannotJoin(invite, user.email, hasPractice) ?? 'join', ...details };
}
