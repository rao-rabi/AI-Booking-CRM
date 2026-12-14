import { describe, expect, it, vi } from 'vitest';

import type { OpenInvite } from '../data/invite-repo';
import { acceptInvite } from './accept-invite';

const invite: OpenInvite = {
  id: 'i1',
  workspaceId: 'w1',
  email: 'sam@example.com',
  role: 'nurse',
  practiceName: 'Riverside Dental',
};
const user = { userId: 'u1', email: 'Sam@Example.com' };

function run(overrides: Partial<Parameters<typeof acceptInvite>[0]> = {}, joined = true) {
  const join = vi.fn(async () => joined);
  const input = { invite, user, hasPractice: false, displayName: 'Sam', ...overrides };
  return { join, outcome: acceptInvite(input, { join }) };
}

describe('acceptInvite', () => {
  it('joins the invited person to the practice in the invited role', async () => {
    const { join, outcome } = run();
    expect(await outcome).toBe('joined');
    expect(join).toHaveBeenCalledWith({ invite, userId: 'u1', displayName: 'Sam' });
  });

  it('refuses someone signed in with a different email', async () => {
    const { join, outcome } = run({ user: { userId: 'u2', email: 'eve@example.com' } });
    expect(await outcome).toBe('wrong_email');
    expect(join).not.toHaveBeenCalled();
  });

  it('refuses someone who already belongs to a practice', async () => {
    const { join, outcome } = run({ hasPractice: true });
    expect(await outcome).toBe('already_member');
    expect(join).not.toHaveBeenCalled();
  });

  it('treats a missing or already-used invite as expired', async () => {
    expect(await run({ invite: null }).outcome).toBe('expired');
    expect(await run({}, false).outcome).toBe('expired');
  });
});
