import { describe, expect, test } from 'vitest';

import type { Schedule } from './find-free-slots';
import { listStartTimes } from './list-start-times';

const DAY = '2026-06-01'; // a Monday in BST, so 09:00 local is 08:00Z
const schedule: Schedule = {
  timeZone: 'Europe/London',
  openingHours: { mon: [{ opens: '09:00', closes: '10:30' }] },
  staff: [{ id: 'hughes', workingHours: { mon: [{ opens: '08:00', closes: '18:00' }] } }],
  bookings: [
    {
      staffId: 'hughes',
      startsAt: new Date(`${DAY}T08:30:00Z`),
      endsAt: new Date(`${DAY}T09:00:00Z`),
      bufferMin: 0,
    },
  ],
};
const checkUp = { durationMin: 30, bufferMin: 0 };
const summary = (now: Date) =>
  listStartTimes(schedule, checkUp, 'hughes', DAY, now).map(
    (t) => `${t.startsAt.toISOString().slice(11, 16)} ${t.state}`,
  );

describe('listStartTimes', () => {
  test('offers every time the service fits inside opening hours, marking taken ones', () => {
    expect(summary(new Date('2026-05-01T00:00:00Z'))).toEqual([
      '08:00 free',
      '08:15 taken',
      '08:30 taken',
      '08:45 taken',
      '09:00 free',
    ]);
  });

  test('marks times that have gone as past', () => {
    expect(summary(new Date(`${DAY}T08:10:00Z`))[0]).toBe('08:00 past');
  });

  test('offers nothing on a day the practice is closed or for an unknown clinician', () => {
    expect(listStartTimes(schedule, checkUp, 'hughes', '2026-06-02', new Date(0))).toEqual([]);
    expect(listStartTimes(schedule, checkUp, 'nobody', DAY, new Date(0))).toEqual([]);
  });
});
