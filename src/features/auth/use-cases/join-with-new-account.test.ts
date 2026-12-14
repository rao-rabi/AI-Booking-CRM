import { describe, expect, it, vi } from 'vitest';

import type { OpenInvite } from '../data/invite-repo';
import { INVITE_ACCOUNTS_PER_IP, joinWithNewAccount } from './join-with-new-account';

const invite: OpenInvite = {
  id: 'i1',
  workspaceId: 'w1',
  email: 'sam@example.com',
  role: 'receptionist',
  practiceName: 'Riverside Dental',
};

function setup(attempts = 0) {
  return {
    counter: { count: vi.fn(async () => attempts), increment: vi.fn(async () => attempts + 1) },
    logEvent: vi.fn(async () => undefined),
    createUser: vi.fn(async () => ({ userId: 'u1' }) as { userId: string } | 'exists' | 'weak'),
    join: vi.fn(async () => true),
    signIn: vi.fn(async () => undefined),
  };
}
const input = { invite, fullName: 'Sam Jones', password: 'a long passphrase', ipHash: 'ip' };

describe('joinWithNewAccount', () => {
  it('creates the account for the invited address, joins, then signs in', async () => {
    const deps = setup();
    expect(await joinWithNewAccount(input, deps)).toBe('joined');
    expect(deps.createUser).toHaveBeenCalledWith('sam@example.com', 'a long passphrase');
    expect(deps.join).toHaveBeenCalledWith({ invite, userId: 'u1', displayName: 'Sam Jones' });
    expect(deps.signIn).toHaveBeenCalledWith('sam@example.com', 'a long passphrase');
  });

  it('stops account creation from one IP after the hourly limit', async () => {
    const deps = setup(INVITE_ACCOUNTS_PER_IP.max);
    expect(await joinWithNewAccount(input, deps)).toBe('limited');
    expect(deps.createUser).not.toHaveBeenCalled();
    expect(deps.logEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'rate_limited' }));
  });

  it('sends people who already have an account to sign in instead', async () => {
    const deps = setup();
    deps.createUser.mockResolvedValueOnce('exists');
    expect(await joinWithNewAccount(input, deps)).toBe('exists');
    expect(deps.join).not.toHaveBeenCalled();
  });

  it('makes no account for an expired invite', async () => {
    const deps = setup();
    expect(await joinWithNewAccount({ ...input, invite: null }, deps)).toBe('expired');
    expect(deps.createUser).not.toHaveBeenCalled();
  });
});
