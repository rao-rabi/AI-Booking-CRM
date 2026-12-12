import { describe, expect, it } from 'vitest';

import { parsePounds, poundsField } from './money';

describe('parsePounds', () => {
  it('reads pounds as staff type them', () => {
    expect(parsePounds('45')).toBe(4500);
    expect(parsePounds('45.5')).toBe(4550);
    expect(parsePounds('£ 326.70')).toBe(32670);
  });

  it('rejects negatives, fractions of a penny and words', () => {
    expect(parsePounds('-5')).toBeNull();
    expect(parsePounds('4.555')).toBeNull();
    expect(parsePounds('free')).toBeNull();
  });

  it('formats pence for an input', () => {
    expect(poundsField(2740)).toBe('27.40');
  });
});
