import { describe, expect, test } from 'vitest';

import type { DayBooking, DaySchedule } from '../data/day-schedule';
import { suggestTimes } from './suggest-times';

const hours = { mon: [{ opens: '09:00', closes: '10:30' }] };
const busy: DayBooking = {
  id: 'b1',
  staffId: 'hughes',
  customerId: 'sam',
  serviceId: 'check-up',
  patientName: 'Sam',
  serviceName: 'Check-up',
  // 09:30 to 10:00 in London (BST).
  startsAt: new Date('2026-06-01T08:30:00Z'),
  endsAt: new Date('2026-06-01T09:00:00Z'),
  bufferMin: 0,
  status: 'confirmed',
};
const schedule: DaySchedule = {
  date: '2026-06-01',
  timeZone: 'Europe/London',
  openingHours: hours,
  staff: [{ id: 'hughes', name: 'Dr Hughes', colour: '#0e7490', workingHours: hours }],
  bookings: [busy],
};
const base = {
  staffId: 'hughes',
  service: { durationMin: 30, bufferMin: 0 },
  date: '2026-06-01',
  now: new Date('2026-06-01T06:00:00Z'),
};

describe('suggestTimes', () => {
  test('offers free local times around existing appointments', () => {
    expect(suggestTimes(schedule, base)).toEqual(['09:00', '10:00']);
  });

  test("counts a moving booking's own time as free", () => {
    expect(suggestTimes(schedule, { ...base, excludeBookingId: 'b1' })).toContain('09:30');
  });

  test('offers nothing for a day that is not on screen', () => {
    expect(suggestTimes(schedule, { ...base, date: '2026-06-02' })).toEqual([]);
  });
});
