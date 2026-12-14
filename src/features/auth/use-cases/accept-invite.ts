import type { OpenInvite } from '../data/invite-repo';

export type AcceptOutcome = 'joined' | 'expired' | 'wrong_email' | 'already_member';

type Input = {
  invite: OpenInvite | null;
  user: { userId: string; email: string };
  hasPractice: boolean;
  displayName: string | null;
};

type Deps = {
  join: (join: {
    invite: OpenInvite;
    userId: string;
    displayName: string | null;
  }) => Promise<boolean>;
};

/** Why this person can't use this invite, or null when they can. */
export function whyCannotJoin(
  invite: OpenInvite | null,
  email: string,
  hasPractice: boolean,
): Exclude<AcceptOutcome, 'joined'> | null {
  if (!invite) return 'expired';
  if (email.toLowerCase() !== invite.email) return 'wrong_email';
  if (hasPractice) return 'already_member';
  return null;
}

/**
 * Joins the practice an invite is for. The signed-in email must be the invited one, so a
 * forwarded link is no use to anyone else, and each person belongs to one practice.
 */
export async function acceptInvite(input: Input, deps: Deps): Promise<AcceptOutcome> {
  const { invite, user } = input;
  const blocked = whyCannotJoin(invite, user.email, input.hasPractice);
  if (blocked || !invite) return blocked ?? 'expired';
  const joined = await deps.join({ invite, userId: user.userId, displayName: input.displayName });
  return joined ? 'joined' : 'expired';
}
