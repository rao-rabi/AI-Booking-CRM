import { describe, expect, test } from 'vitest';

import type { Gap, WaitlistEntry } from '../data/types';
import { fits, matchGaps } from './match-gaps';

const at = (time: string) => new Date(`2026-12-15T${time}:00Z`);
const gap = (start: string, end: string, staffId = 'hughes'): Gap => ({
  bookingId: `${staffId}-${start}`,
  staffId,
  staffName: 'Dr Hughes',
  startsAt: at(start),
  endsAt: at(end),
  startMinute: Number(start.slice(0, 2)) * 60 + Number(start.slice(3)),
});
const entry = (name: string, change: Partial<WaitlistEntry> = {}): WaitlistEntry => ({
  id: name,
  customerId: name,
  name,
  phone: null,
  serviceId: 'check-up',
  serviceName: 'Check-up',
  durationMin: 30,
  bufferMin: 0,
  staffId: null,
  staffName: null,
  partOfDay: 'any',
  note: '',
  createdAt: new Date('2026-12-01T09:00:00Z'),
  ...change,
});

describe('matching the waiting list to freed slots', () => {
  test('a treatment that fits, with any clinician, at any time', () => {
    expect(fits(entry('Ann'), gap('10:00', '10:30'))).toBe(true);
  });

  test('not when the treatment runs past the gap', () => {
    expect(fits(entry('Ann', { durationMin: 45 }), gap('10:00', '10:30'))).toBe(false);
  });

  test('leaves clean-up time to the booking check', () => {
    expect(fits(entry('Ann', { durationMin: 30, bufferMin: 15 }), gap('10:00', '10:30'))).toBe(
      true,
    );
  });

  test('only with the clinician the patient asked for', () => {
    expect(fits(entry('Ann', { staffId: 'patel' }), gap('10:00', '10:30'))).toBe(false);
    expect(fits(entry('Ann', { staffId: 'hughes' }), gap('10:00', '10:30'))).toBe(true);
  });

  test('"any clinician" means any clinician who does that treatment', () => {
    const treatedBy = new Map([['filling', new Set(['patel'])]]);
    const filling = entry('Ann', { serviceId: 'filling' });
    expect(fits(filling, gap('10:00', '10:30', 'hughes'), treatedBy)).toBe(false);
    expect(fits(filling, gap('10:00', '10:30', 'patel'), treatedBy)).toBe(true);
    expect(fits(entry('Ann', { serviceId: 'new' }), gap('10:00', '10:30'), treatedBy)).toBe(true);
  });

  test('respects mornings and afternoons, with noon counting as afternoon', () => {
    expect(fits(entry('Ann', { partOfDay: 'morning' }), gap('12:00', '12:30'))).toBe(false);
    expect(fits(entry('Ann', { partOfDay: 'afternoon' }), gap('12:00', '12:30'))).toBe(true);
  });

  test('offers the longest-waiting patient first', () => {
    const [match] = matchGaps(
      [gap('10:00', '10:30')],
      [
        entry('Recent', { createdAt: new Date('2026-12-10T09:00:00Z') }),
        entry('Patient', { createdAt: new Date('2026-11-20T09:00:00Z') }),
      ],
    );
    expect(match!.candidates.map((c) => c.name)).toEqual(['Patient', 'Recent']);
  });
});
