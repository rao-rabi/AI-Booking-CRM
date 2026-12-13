import { describe, expect, test, vi } from 'vitest';

import { fillGap } from './fill-gap';

describe('filling a gap from the waiting list', () => {
  test('books the patient, then takes them off the list', async () => {
    const markBooked = vi.fn(async () => true);
    expect(await fillGap({ book: async () => ({ ok: true }), markBooked })).toEqual({ ok: true });
    expect(markBooked).toHaveBeenCalledOnce();
  });

  test('keeps them on the list when the slot was taken meanwhile', async () => {
    const markBooked = vi.fn(async () => true);
    const taken = { ok: false as const, message: 'That time was just taken.' };
    expect(await fillGap({ book: async () => taken, markBooked })).toEqual(taken);
    expect(markBooked).not.toHaveBeenCalled();
  });
});
