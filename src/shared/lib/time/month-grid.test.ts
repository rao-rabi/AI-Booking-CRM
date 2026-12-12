import { describe, expect, it } from 'vitest';

import { monthGrid } from './month-grid';

describe('monthGrid', () => {
  it('starts on the Monday on or before the 1st and covers six weeks', () => {
    const days = monthGrid('2026-12');

    expect(days[0]).toBe('2026-11-30');
    expect(days).toHaveLength(42);
    expect(days.at(-1)).toBe('2027-01-10');
  });

  it('starts on the 1st when the month begins on a Monday', () => {
    expect(monthGrid('2027-03')[0]).toBe('2027-03-01');
  });
});
