import { describe, expect, it, vi } from 'vitest';

import { changeAccent } from './change-accent';

const owner = { userId: 'u1', workspaceId: 'ws1', role: 'owner' as const };

describe('changeAccent', () => {
  it('saves the owner’s choice for their practice', async () => {
    const save = vi.fn().mockResolvedValue(true);

    await expect(changeAccent({ save }, owner, 'indigo')).resolves.toBe('saved');
    expect(save).toHaveBeenCalledWith('ws1', 'indigo');
  });

  it('turns staff away without touching the database', async () => {
    const save = vi.fn();

    await expect(changeAccent({ save }, { ...owner, role: 'clinician' }, 'rose')).resolves.toBe(
      'not_owner',
    );
    expect(save).not.toHaveBeenCalled();
  });

  it('reports when the database changed nothing', async () => {
    const save = vi.fn().mockResolvedValue(false);

    await expect(changeAccent({ save }, owner, 'slate')).resolves.toBe('not_saved');
  });
});
