import { expect, test } from 'vitest';

import { formatDate, ukDate } from './format';

test('ukDate writes dates the British way without a comma', () => {
  expect(ukDate('2026-12-12')).toBe('Sat 12 Dec 2026');
});

test('formatDate keeps the calendar day whatever the server timezone', () => {
  expect(formatDate('2026-03-29', { weekday: 'long', day: 'numeric', month: 'long' })).toBe(
    'Sunday 29 March',
  );
});

test('short months use three letters, as UK practices write them', () => {
  expect(ukDate('2026-09-14')).toBe('Mon 14 Sep 2026');
  expect(formatDate('2026-09-30', { month: 'long' })).toBe('September');
});
