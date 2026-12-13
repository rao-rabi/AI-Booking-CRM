import { describe, expect, test, vi } from 'vitest';

import { updatePractice } from './update-practice';

const owner = { userId: 'u1', workspaceId: 'w1', role: 'owner' as const };

describe('updatePractice', () => {
  test('saves for the owner', async () => {
    expect(await updatePractice(owner, async () => true)).toBe('saved');
  });

  test('refuses anyone else without touching the database', async () => {
    const save = vi.fn(async () => true);
    expect(await updatePractice({ ...owner, role: 'receptionist' }, save)).toBe('not_owner');
    expect(save).not.toHaveBeenCalled();
  });

  test('reports a booking address another practice already uses', async () => {
    const clash = Object.assign(new Error('insert failed'), { cause: { code: '23505' } });
    expect(
      await updatePractice(owner, async () => {
        throw clash;
      }),
    ).toBe('address_taken');
  });

  test('lets unexpected errors through', async () => {
    await expect(
      updatePractice(owner, async () => {
        throw new Error('connection lost');
      }),
    ).rejects.toThrow('connection lost');
  });
});
