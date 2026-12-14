import type { AttemptCounter } from '@/shared/lib/security/attempt-counter';
import type { SecurityEvent } from '@/shared/lib/security/security-events';

import type { OpenInvite } from '../data/invite-repo';

/** Each invite makes one account, but the form is still a way to create accounts. */
export const INVITE_ACCOUNTS_PER_IP = { max: 5, windowSeconds: 60 * 60 } as const;

export type NewAccountOutcome = 'joined' | 'expired' | 'limited' | 'exists' | 'weak';

type Input = { invite: OpenInvite | null; fullName: string; password: string; ipHash: string };

type Deps = {
  counter: AttemptCounter;
  logEvent: (event: SecurityEvent) => Promise<void>;
  createUser: (email: string, password: string) => Promise<{ userId: string } | 'exists' | 'weak'>;
  join: (join: { invite: OpenInvite; userId: string; displayName: string }) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<void>;
};

/**
 * Makes an account for the invited address and joins the practice. The link went to that
 * address (or came from the owner), so it stands in for the usual confirmation email.
 */
export async function joinWithNewAccount(input: Input, deps: Deps): Promise<NewAccountOutcome> {
  const key = `invite-account:ip:${input.ipHash}`;
  if ((await deps.counter.count(key)) >= INVITE_ACCOUNTS_PER_IP.max) {
    await deps.logEvent({
      type: 'rate_limited',
      ipHash: input.ipHash,
      detail: { route: 'invite' },
    });
    return 'limited';
  }
  await deps.counter.increment(key, INVITE_ACCOUNTS_PER_IP.windowSeconds);

  const { invite } = input;
  if (!invite) return 'expired';
  const account = await deps.createUser(invite.email, input.password);
  if (account === 'exists' || account === 'weak') return account;
  const joined = await deps.join({ invite, userId: account.userId, displayName: input.fullName });
  if (!joined) return 'expired';
  await deps.signIn(invite.email, input.password);
  return 'joined';
}
