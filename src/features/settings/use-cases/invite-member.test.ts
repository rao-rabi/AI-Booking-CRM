import { describe, expect, it, vi } from 'vitest';

import { inviteMember } from './invite-member';

const now = new Date('2026-12-14T09:00:00Z');
const input = {
  canManage: true,
  email: 'nurse@example.com',
  teamEmails: ['Owner@example.com'],
  now,
};

const deps = () => ({
  newToken: () => ({ token: 'secret', hash: 'hashed' }),
  save: vi.fn().mockResolvedValue(undefined),
  send: vi.fn().mockResolvedValue({ sent: true }),
});

describe('inviteMember', () => {
  it('stores only the hash, expires in 7 days, and emails the link', async () => {
    const d = deps();
    expect(await inviteMember(input, d)).toEqual({ ok: true, token: 'secret', emailed: true });
    expect(d.save).toHaveBeenCalledWith('hashed', new Date('2026-12-21T09:00:00Z'));
    expect(d.send).toHaveBeenCalledWith('secret');
  });

  it('still gives the owner the link when email is not set up', async () => {
    const d = {
      ...deps(),
      send: vi.fn().mockResolvedValue({ sent: false, reason: 'not_configured' }),
    };
    expect(await inviteMember(input, d)).toEqual({ ok: true, token: 'secret', emailed: false });
  });

  it('refuses non-owners and people already in the practice', async () => {
    const d = deps();
    expect(await inviteMember({ ...input, canManage: false }, d)).toEqual({
      ok: false,
      reason: 'not_owner',
    });
    expect(await inviteMember({ ...input, email: 'owner@example.com' }, d)).toEqual({
      ok: false,
      reason: 'already_member',
    });
    expect(d.save).not.toHaveBeenCalled();
  });
});
