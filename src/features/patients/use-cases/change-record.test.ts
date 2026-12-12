import { describe, expect, it, vi } from 'vitest';

import { changeRecord } from './change-record';

describe('changeRecord', () => {
  it('saves a change to a patient of this practice', async () => {
    const change = vi.fn().mockResolvedValue(undefined);

    await expect(changeRecord(async () => true, change)).resolves.toBe('saved');
    expect(change).toHaveBeenCalledOnce();
  });

  it('changes nothing for a patient who is not in this practice', async () => {
    const change = vi.fn();

    await expect(changeRecord(async () => false, change)).resolves.toBe('not_found');
    expect(change).not.toHaveBeenCalled();
  });

  it('reports a change that found nothing to change, such as an allergy already removed', async () => {
    await expect(
      changeRecord(
        async () => true,
        async () => false,
      ),
    ).resolves.toBe('not_found');
  });
});
