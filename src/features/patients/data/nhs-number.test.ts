import { describe, expect, it } from 'vitest';

import { formatNhsNumber, normaliseNhsNumber } from './nhs-number';

describe('normaliseNhsNumber', () => {
  it('accepts a valid number, with or without spaces', () => {
    expect(normaliseNhsNumber('943 476 5919')).toBe('9434765919');
    expect(normaliseNhsNumber('9434765919')).toBe('9434765919');
  });

  it('rejects a wrong check digit, the wrong length, and letters', () => {
    expect(normaliseNhsNumber('9434765918')).toBeNull();
    expect(normaliseNhsNumber('943476591')).toBeNull();
    expect(normaliseNhsNumber('94347659AB')).toBeNull();
  });

  it('rejects numbers whose check digit would be 10', () => {
    // Weighted sum 12 leaves remainder 1, so the check digit would be 10.
    expect(normaliseNhsNumber('1000000010')).toBeNull();
  });

  it('prints in groups of 3, 3 and 4', () => {
    expect(formatNhsNumber('9434765919')).toBe('943 476 5919');
  });
});
