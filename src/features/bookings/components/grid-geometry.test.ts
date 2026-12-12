import { describe, expect, test } from 'vitest';

import { dayWindow, PX_PER_MIN, snappedMinute } from './grid-geometry';

// 1 June 2026 is a Monday.
const MONDAY = '2026-06-01';

describe('dayWindow', () => {
  test('widens split opening hours to whole hours', () => {
    const hours = {
      mon: [
        { opens: '08:30', closes: '12:00' },
        { opens: '13:00', closes: '17:15' },
      ],
    };
    expect(dayWindow(hours, MONDAY)).toEqual({ startMin: 8 * 60, endMin: 18 * 60 });
  });

  test('falls back to 08:00 to 18:00 on a closed day', () => {
    expect(dayWindow({ tue: [{ opens: '09:00', closes: '17:00' }] }, MONDAY)).toEqual({
      startMin: 480,
      endMin: 1080,
    });
  });
});

describe('snappedMinute', () => {
  const window = { startMin: 480, endMin: 1080 };

  test('snaps a drag to the nearest 15 minutes', () => {
    expect(snappedMinute(600, 20 * PX_PER_MIN, window)).toBe(615);
    expect(snappedMinute(600, -6 * PX_PER_MIN, window)).toBe(600);
  });

  test('never lands outside the visible day', () => {
    expect(snappedMinute(500, -1000, window)).toBe(480);
    expect(snappedMinute(1000, 1000, window)).toBe(1065);
  });
});
