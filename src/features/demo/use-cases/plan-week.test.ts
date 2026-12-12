import { describe, expect, test } from 'vitest';

import { addMinutes } from '@/shared/lib/time/zoned';

import { SERVICES_BY_STAFF } from '../data/practice';
import { planHistory, planWeek } from './plan-week';

const WEDNESDAY_NOON = new Date('2026-06-03T11:00:00Z');
const week = planWeek(WEDNESDAY_NOON);

describe('planWeek', () => {
  test('fills the week with about 40 bookings', () => {
    expect(week.length).toBeGreaterThanOrEqual(35);
    expect(week.length).toBeLessThanOrEqual(50);
  });

  test('never double-books anyone, counting clean-up buffers', () => {
    for (const a of week) {
      for (const b of week) {
        if (a === b || a.staffId !== b.staffId) continue;
        const overlap =
          a.startsAt < addMinutes(b.endsAt, b.bufferMin) &&
          b.startsAt < addMinutes(a.endsAt, a.bufferMin);
        expect(overlap, `${a.startsAt.toISOString()} and ${b.startsAt.toISOString()}`).toBe(false);
      }
    }
  });

  test('stays within the week, Monday to Saturday', () => {
    for (const booking of week) {
      expect(booking.startsAt >= new Date('2026-06-01T00:00:00Z')).toBe(true);
      expect(booking.endsAt <= new Date('2026-06-07T00:00:00Z')).toBe(true);
    }
  });

  test('plans the coming week at the weekend, so the demo always has appointments ahead', () => {
    const sundayEvening = new Date('2026-06-07T18:00:00Z');
    const planned = planWeek(sundayEvening);

    expect(planned.every((b) => b.startsAt >= new Date('2026-06-08T00:00:00Z'))).toBe(true);
    expect(planned.every((b) => b.status === 'confirmed')).toBe(true);
  });

  test('only gives each person services they offer', () => {
    for (const booking of week) {
      expect(SERVICES_BY_STAFF[booking.staffId]).toContain(booking.serviceId);
    }
  });

  test('marks past bookings as attended or missed and future ones as confirmed', () => {
    for (const booking of week) {
      const expected = booking.endsAt < WEDNESDAY_NOON ? ['completed', 'no_show'] : ['confirmed'];
      expect(expected).toContain(booking.status);
    }
  });

  test('is the same every time', () => {
    expect(planWeek(WEDNESDAY_NOON)).toEqual(week);
  });
});

describe('planHistory', () => {
  const history = planHistory(WEDNESDAY_NOON);

  test('covers the twelve weeks before the demo week, all in the past', () => {
    expect(history.length).toBeGreaterThan(26 * 30);
    expect(history.every((b) => b.endsAt < new Date('2026-06-01T00:00:00Z'))).toBe(true);
    expect(history.every((b) => b.startsAt >= new Date('2025-12-01T00:00:00Z'))).toBe(true);
  });

  test('has realistic outcomes: mostly attended, some FTA and cancellations', () => {
    const share = (status: string) =>
      history.filter((b) => b.status === status).length / history.length;
    expect(share('completed')).toBeGreaterThan(0.8);
    expect(share('no_show')).toBeGreaterThan(0.02);
    expect(share('cancelled')).toBeGreaterThan(0.02);
  });
});
