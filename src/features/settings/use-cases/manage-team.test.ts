import { describe, expect, it, vi } from 'vitest';

import { changeRole, removeMember } from './manage-team';

const owner = { memberId: 'me', canManage: true };
const nurse = { id: 'n1', role: 'nurse' as const };
const otherOwner = { id: 'o2', role: 'owner' as const };

const deps = (target: unknown, owners: number) => ({
  target: vi.fn().mockResolvedValue(target),
  owners: vi.fn().mockResolvedValue(owners),
  save: vi.fn().mockResolvedValue(undefined),
  remove: vi.fn().mockResolvedValue(undefined),
});

describe('changeRole', () => {
  it("lets the owner change a colleague's role", async () => {
    const d = deps(nurse, 1);
    expect(await changeRole(owner, 'receptionist', d)).toBe('saved');
    expect(d.save).toHaveBeenCalledWith('receptionist');
  });

  it('refuses non-owners, changes to yourself, and demoting the last owner', async () => {
    const d = deps(nurse, 1);
    expect(await changeRole({ memberId: 'me', canManage: false }, 'owner', d)).toBe('not_owner');
    expect(await changeRole(owner, 'nurse', deps({ id: 'me', role: 'owner' }, 2))).toBe('yourself');
    expect(await changeRole(owner, 'nurse', deps(otherOwner, 1))).toBe('last_owner');
    expect(await changeRole(owner, 'nurse', deps(null, 1))).toBe('not_found');
    expect(d.save).not.toHaveBeenCalled();
  });

  it('allows demoting an owner when another owner remains', async () => {
    expect(await changeRole(owner, 'clinician', deps(otherOwner, 2))).toBe('saved');
  });
});

describe('removeMember', () => {
  it('removes a colleague but never yourself or the last owner', async () => {
    const d = deps(nurse, 1);
    expect(await removeMember(owner, d)).toBe('saved');
    expect(d.remove).toHaveBeenCalled();
    expect(await removeMember(owner, deps({ id: 'me', role: 'owner' }, 2))).toBe('yourself');
    expect(await removeMember(owner, deps(otherOwner, 1))).toBe('last_owner');
  });
});
