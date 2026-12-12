import { describe, expect, test } from 'vitest';

import { checkSlot, findFreeSlots, type Schedule } from './find-free-slots';

const DAY = '2026-06-01'; // a Monday in BST, so 09:00 local is 08:00Z
const EARLY = new Date('2026-05-01T00:00:00Z');
const utc = (time: string) => new Date(`${DAY}T${time}:00Z`);
const times = (slots: { startsAt: Date }[]) =>
  slots.map((s) => s.startsAt.toISOString().slice(11, 16));

const checkUp = { durationMin: 30, bufferMin: 0 };

function schedule(overrides: Partial<Schedule> = {}): Schedule {
  return {
    timeZone: 'Europe/London',
    openingHours: { mon: [{ opens: '09:00', closes: '11:00' }] },
    staff: [{ id: 'hughes', workingHours: { mon: [{ opens: '08:00', closes: '18:00' }] } }],
    bookings: [],
    ...overrides,
  };
}

describe('findFreeSlots', () => {
  test('offers every 15 minutes within opening hours', () => {
    expect(times(findFreeSlots(schedule(), checkUp, DAY, EARLY))).toEqual([
      '08:00',
      '08:15',
      '08:30',
      '08:45',
      '09:00',
      '09:15',
      '09:30',
    ]);
  });

  test("keeps to the staff member's own hours", () => {
    const staff = [{ id: 'hughes', workingHours: { mon: [{ opens: '10:00', closes: '12:00' }] } }];
    expect(times(findFreeSlots(schedule({ staff }), checkUp, DAY, EARLY))).toEqual([
      '09:00',
      '09:15',
      '09:30',
    ]);
  });

  test('skips times that clash with a booking, including its clean-up buffer', () => {
    const bookings = [
      { staffId: 'hughes', startsAt: utc('08:30'), endsAt: utc('09:00'), bufferMin: 15 },
    ];
    expect(times(findFreeSlots(schedule({ bookings }), checkUp, DAY, EARLY))).toEqual([
      '08:00',
      '09:15',
      '09:30',
    ]);
  });

  test("leaves room for the new service's own buffer", () => {
    const bookings = [
      { staffId: 'hughes', startsAt: utc('09:00'), endsAt: utc('09:30'), bufferMin: 0 },
    ];
    const withBuffer = { durationMin: 30, bufferMin: 15 };
    expect(times(findFreeSlots(schedule({ bookings }), withBuffer, DAY, EARLY))).toEqual([
      '08:00',
      '08:15',
      '09:30',
    ]);
  });

  test("ignores other staff members' bookings", () => {
    const bookings = [
      { staffId: 'patel', startsAt: utc('08:00'), endsAt: utc('10:00'), bufferMin: 0 },
    ];
    expect(findFreeSlots(schedule({ bookings }), checkUp, DAY, EARLY)).toHaveLength(7);
  });

  test('offers nothing in the past', () => {
    expect(times(findFreeSlots(schedule(), checkUp, DAY, utc('09:10')))).toEqual([
      '09:15',
      '09:30',
    ]);
  });

  test('offers nothing on a closed day', () => {
    expect(findFreeSlots(schedule(), checkUp, '2026-06-02', EARLY)).toEqual([]);
  });

  test('offers nothing when the service is longer than the day', () => {
    expect(findFreeSlots(schedule(), { durationMin: 180, bufferMin: 0 }, DAY, EARLY)).toEqual([]);
  });
});

describe('checkSlot', () => {
  const slot = (start: string, end: string) => ({
    staffId: 'hughes',
    startsAt: utc(start),
    endsAt: utc(end),
  });

  test('accepts a free time, including one not on the 15-minute grid', () => {
    expect(checkSlot(schedule(), checkUp, slot('08:05', '08:35'), DAY, EARLY)).toBe('ok');
  });

  test.each([
    ['in_past', slot('08:00', '08:30'), utc('09:00')],
    ['outside_hours', slot('09:45', '10:15'), EARLY],
    ['outside_hours', { ...slot('08:00', '08:30'), staffId: 'nobody' }, EARLY],
  ])('reports %s', (expected, candidate, now) => {
    expect(checkSlot(schedule(), checkUp, candidate, DAY, now)).toBe(expected);
  });

  test('reports a clash', () => {
    const bookings = [
      { staffId: 'hughes', startsAt: utc('08:00'), endsAt: utc('08:30'), bufferMin: 0 },
    ];
    expect(checkSlot(schedule({ bookings }), checkUp, slot('08:15', '08:45'), DAY, EARLY)).toBe(
      'clash',
    );
  });
});
