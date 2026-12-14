import { describe, expect, it } from 'vitest';

import { imageType } from './image-type';

const bytes = (...values: number[]) => new Uint8Array(values);

describe('imageType', () => {
  it('recognises JPEG, PNG and WebP by their first bytes', () => {
    expect(imageType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg');
    expect(imageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe('image/png');
    const webp = new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 ');
    expect(imageType(webp)).toBe('image/webp');
  });

  it('rejects anything else, whatever it is called', () => {
    expect(imageType(new TextEncoder().encode('<svg onload=alert(1)>'))).toBeNull();
    expect(imageType(new TextEncoder().encode('RIFF\0\0\0\0WAVE'))).toBeNull();
    expect(imageType(bytes())).toBeNull();
  });
});
