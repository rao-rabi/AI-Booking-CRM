import { describe, expect, it } from 'vitest';

import { parseRange } from './range';

describe('parseRange', () => {
  it('accepts the periods we offer', () => {
    expect(parseRange('7')).toBe(7);
    expect(parseRange('90')).toBe(90);
  });

  it('falls back to 30 days for anything else', () => {
    expect(parseRange(undefined)).toBe(30);
    expect(parseRange('365')).toBe(30);
    expect(parseRange(['7', '90'])).toBe(30);
  });
});
