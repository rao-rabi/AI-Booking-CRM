import { describe, expect, it, vi } from 'vitest';

import { PHOTO_MAX_BYTES } from '@/shared/lib/images/limits';

import { setClinicianPhoto } from './set-clinician-photo';

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

describe('setClinicianPhoto', () => {
  it('saves a real image for the owner, with the type read from its bytes', async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    expect(await setClinicianPhoto({ canManage: true, bytes: jpeg }, { save })).toBe('saved');
    expect(save).toHaveBeenCalledWith('image/jpeg');
  });

  it('refuses staff who are not the owner', async () => {
    const save = vi.fn();
    expect(await setClinicianPhoto({ canManage: false, bytes: jpeg }, { save })).toBe('not_owner');
    expect(save).not.toHaveBeenCalled();
  });

  it('refuses a file that is too big or not an image', async () => {
    const save = vi.fn();
    const big = new Uint8Array(PHOTO_MAX_BYTES + 1);
    big.set(jpeg);
    expect(await setClinicianPhoto({ canManage: true, bytes: big }, { save })).toBe('too_large');
    const svg = new TextEncoder().encode('<svg onload="alert(1)"></svg>');
    expect(await setClinicianPhoto({ canManage: true, bytes: svg }, { save })).toBe('not_an_image');
    expect(save).not.toHaveBeenCalled();
  });
});
