import { describe, expect, test } from 'vitest';

import {
  addDays,
  addMinutes,
  clockTime,
  localDate,
  minuteOfDay,
  weekdayOf,
  zonedTime,
} from './zoned';

const LONDON = 'Europe/London';

describe('zonedTime', () => {
  test('uses GMT in winter and BST in summer', () => {
    expect(zonedTime('2026-01-15', '09:00', LONDON).toISOString()).toBe('2026-01-15T09:00:00.000Z');
    expect(zonedTime('2026-06-01', '09:00', LONDON).toISOString()).toBe('2026-06-01T08:00:00.000Z');
  });

  test('handles the days the clocks change', () => {
    // Clocks go forward at 01:00 on 29 March 2026 and back at 02:00 on 25 October.
    expect(zonedTime('2026-03-29', '09:00', LONDON).toISOString()).toBe('2026-03-29T08:00:00.000Z');
    expect(zonedTime('2026-10-25', '09:00', LONDON).toISOString()).toBe('2026-10-25T09:00:00.000Z');
  });

  test('works for other timezones', () => {
    expect(zonedTime('2026-06-01', '09:00', 'America/New_York').toISOString()).toBe(
      '2026-06-01T13:00:00.000Z',
    );
  });
});

describe('calendar helpers', () => {
  test('localDate uses the local day, not the UTC day', () => {
    expect(localDate(new Date('2026-06-01T23:30:00Z'), LONDON)).toBe('2026-06-02');
  });

  test('weekdayOf, addDays and addMinutes', () => {
    expect(weekdayOf('2026-06-01')).toBe('mon');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addMinutes(new Date('2026-06-01T08:00:00Z'), 90).toISOString()).toBe(
      '2026-06-01T09:30:00.000Z',
    );
  });
});

describe('minuteOfDay', () => {
  test('uses British Summer Time in June', () => {
    expect(minuteOfDay(new Date('2026-06-01T08:30:00Z'), 'Europe/London')).toBe(9 * 60 + 30);
  });

  test('uses GMT in December', () => {
    expect(minuteOfDay(new Date('2026-12-01T08:30:00Z'), 'Europe/London')).toBe(8 * 60 + 30);
  });
});

test('clockTime pads hours and minutes', () => {
  expect(clockTime(545)).toBe('09:05');
});
