import { describe, expect, test } from 'vitest';

import type { DayBooking, DaySchedule } from '../data/day-schedule';
import { describeHours } from './describe-hours';
import { findNextFree } from './find-next-free';
import { timeChoices } from './time-choices';

// 1 June 2026 is a Monday in BST. Dr Hughes works mornings; Saturdays are closed.
const hours = {
  mon: [{ opens: '09:00', closes: '10:00' }],
  tue: [{ opens: '09:00', closes: '10:00' }],
};
const busy: DayBooking = {
  id: 'b1',
  staffId: 'hughes',
  customerId: 'sam',
  serviceId: 'check-up',
  patientName: 'Sam',
  serviceName: 'Check-up',
  startsAt: new Date('2026-06-01T08:00:00Z'),
  endsAt: new Date('2026-06-01T09:00:00Z'),
  bufferMin: 0,
  status: 'confirmed',
};
const schedule: DaySchedule = {
  date: '2026-06-01',
  days: 2,
  timeZone: 'Europe/London',
  openingHours: hours,
  staff: [{ id: 'hughes', name: 'Dr Hughes', colour: '#0e7490', workingHours: hours }],
  bookings: [busy],
};
const service = { durationMin: 30, bufferMin: 0 };
const EARLY = new Date('2026-05-01T00:00:00Z');

describe('timeChoices', () => {
  test('lists local times with their state for a loaded day', () => {
    expect(
      timeChoices(schedule, { staffId: 'hughes', service, date: '2026-06-01', now: EARLY }),
    ).toEqual([
      { time: '09:00', state: 'taken' },
      { time: '09:15', state: 'taken' },
      { time: '09:30', state: 'taken' },
    ]);
  });

  test("frees a moving booking's own time", () => {
    const choices = timeChoices(schedule, {
      staffId: 'hughes',
      service,
      date: '2026-06-01',
      now: EARLY,
      excludeBookingId: 'b1',
    });
    expect(choices.every((c) => c.state === 'free')).toBe(true);
  });

  test('marks days that are not loaded as unchecked rather than free', () => {
    const choices = timeChoices(schedule, {
      staffId: 'hughes',
      service,
      date: '2026-06-08',
      now: EARLY,
    });
    expect(choices[0]).toEqual({ time: '09:00', state: 'unchecked' });
  });
});

describe('describeHours', () => {
  test('names the hours in local time', () => {
    expect(describeHours(schedule, 'hughes', '2026-06-01')).toBe(
      'Dr Hughes works 09:00–10:00 on Mondays.',
    );
  });

  test('says when the clinician does not work that day', () => {
    expect(describeHours(schedule, 'hughes', '2026-06-06')).toBe(
      'Dr Hughes does not work on Saturdays.',
    );
  });
});

describe('findNextFree', () => {
  test('skips a full day and finds the next morning', () => {
    expect(findNextFree(schedule, { staffId: 'hughes', service, now: EARLY })).toEqual({
      date: '2026-06-02',
      time: '09:00',
    });
  });

  test('returns null when nothing is free in the loaded days', () => {
    const late = new Date('2026-06-03T00:00:00Z');
    expect(findNextFree(schedule, { staffId: 'hughes', service, now: late })).toBeNull();
  });
});
