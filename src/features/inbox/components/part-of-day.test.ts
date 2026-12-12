import { describe, expect, it } from 'vitest';

import { partOfDay } from './part-of-day';

describe('partOfDay', () => {
  it('reads the hour in the practice time zone, not the server’s', () => {
    // 11:30 UTC in June is 12:30 in London (BST).
    expect(partOfDay(new Date('2026-06-01T11:30:00Z'), 'Europe/London')).toBe('afternoon');
    expect(partOfDay(new Date('2026-12-01T08:00:00Z'), 'Europe/London')).toBe('morning');
    expect(partOfDay(new Date('2026-12-01T19:00:00Z'), 'Europe/London')).toBe('evening');
  });
});
