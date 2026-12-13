import { describe, expect, test } from 'vitest';

import { resolveDay, resolvePeriod } from './resolve-day';

// 2026-12-16 is a Wednesday.
const WED = '2026-12-16';

describe('resolveDay', () => {
  test('reads relative days from today', () => {
    expect(resolveDay('tomorrow', WED)).toEqual({ from: '2026-12-17', days: 1 });
    expect(resolveDay('soon', WED)).toEqual({ from: WED, days: 7 });
    expect(resolveDay('this_week', WED)).toEqual({ from: WED, days: 5 });
    expect(resolveDay('next_week', WED)).toEqual({ from: '2026-12-21', days: 7 });
  });

  test('takes a weekday as the next one, today included', () => {
    expect(resolveDay('fri', WED)).toEqual({ from: '2026-12-18', days: 1 });
    expect(resolveDay('wed', WED)).toEqual({ from: WED, days: 1 });
    expect(resolveDay('mon', WED)).toEqual({ from: '2026-12-21', days: 1 });
  });
});

describe('resolvePeriod', () => {
  test('counts this week from Monday and this month from the 1st', () => {
    expect(resolvePeriod('this_week', WED)).toEqual({ from: '2026-12-14', days: 3 });
    expect(resolvePeriod('this_month', WED)).toEqual({ from: '2026-12-01', days: 16 });
  });

  test('covers the whole of last month, across a year end', () => {
    expect(resolvePeriod('last_month', '2027-01-05')).toEqual({ from: '2026-12-01', days: 31 });
  });
});
