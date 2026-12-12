import { describe, expect, test } from 'vitest';

import type { DaySchedule } from '../data/day-schedule';
import { suggestSlot } from './suggest-slot';

// 1 June 2026 is a Monday in BST. Hughes works mornings only, Patel all day.
const open = {
  mon: [{ opens: '09:00', closes: '17:00' }],
  tue: [{ opens: '09:00', closes: '17:00' }],
};
const schedule: DaySchedule = {
  date: '2026-06-01',
  days: 2,
  timeZone: 'Europe/London',
  openingHours: open,
  staff: [
    {
      id: 'hughes',
      name: 'Dr Hughes',
      colour: '#000',
      workingHours: { mon: [{ opens: '09:00', closes: '12:00' }] },
    },
    { id: 'patel', name: 'Dr Patel', colour: '#111', workingHours: open },
  ],
  bookings: [],
};
const service = { durationMin: 30, bufferMin: 0 };
const EARLY = new Date('2026-05-01T00:00:00Z');

describe('suggestSlot', () => {
  test('offers the earliest free time with any clinician', () => {
    expect(suggestSlot(schedule, { service, staffId: null, timeOfDay: 'any', now: EARLY })).toEqual(
      {
        staffId: 'hughes',
        date: '2026-06-01',
        time: '09:00',
      },
    );
  });

  test('respects an afternoon request, which only Dr Patel can meet', () => {
    expect(
      suggestSlot(schedule, { service, staffId: null, timeOfDay: 'afternoon', now: EARLY }),
    ).toEqual({
      staffId: 'patel',
      date: '2026-06-01',
      time: '12:00',
    });
  });

  test('returns null when the named clinician has nothing that fits', () => {
    expect(
      suggestSlot(schedule, { service, staffId: 'hughes', timeOfDay: 'afternoon', now: EARLY }),
    ).toBeNull();
  });

  test('honours an earliest time such as "after 3"', () => {
    expect(
      suggestSlot(schedule, {
        service,
        staffId: null,
        timeOfDay: 'afternoon',
        notBefore: '15:00',
        now: EARLY,
      }),
    ).toEqual({ staffId: 'patel', date: '2026-06-01', time: '15:00' });
  });
});
