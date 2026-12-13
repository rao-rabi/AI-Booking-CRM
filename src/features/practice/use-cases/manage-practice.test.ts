import { describe, expect, it, vi } from 'vitest';

import { managePractice, nextColour } from './manage-practice';

const owner = { userId: 'u1', workspaceId: 'ws1', role: 'owner' as const };

describe('managePractice', () => {
  it('lets the owner make the change', async () => {
    await expect(managePractice(owner, async () => true)).resolves.toBe('saved');
  });

  it('turns staff away without touching anything', async () => {
    const change = vi.fn();
    await expect(managePractice({ ...owner, role: 'clinician' }, change)).resolves.toBe(
      'not_owner',
    );
    expect(change).not.toHaveBeenCalled();
  });

  it('reports a change that matched nothing', async () => {
    await expect(managePractice(owner, async () => false)).resolves.toBe('not_found');
  });
});

describe('nextColour', () => {
  const palette = ['#a', '#b', '#c'];

  it('picks the first colour nobody uses', () => {
    expect(nextColour(palette, ['#a'])).toBe('#b');
  });

  it('reuses the least used colour once all are taken', () => {
    expect(nextColour(palette, ['#a', '#b', '#c', '#a', '#c'])).toBe('#b');
  });
});
