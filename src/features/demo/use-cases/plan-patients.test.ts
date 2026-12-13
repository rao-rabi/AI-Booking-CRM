import { describe, expect, test } from 'vitest';

import { CUSTOMERS } from '../data/practice';
import { planLapsed, withCancellations, withMissed } from './plan-patients';
import { planHistory, planWeek } from './plan-week';

const WEDNESDAY_NOON = new Date('2026-06-03T11:00:00Z');
const week = planWeek(WEDNESDAY_NOON);

describe('planLapsed', () => {
  const lapsed = new Set(CUSTOMERS.filter((c) => c.lapsed).map((c) => c.id));
  const visits = planLapsed(WEDNESDAY_NOON);
  const sixMonthsBefore = new Date('2025-12-03T11:00:00Z');

  test('gives each lapsed patient one attended visit over six months ago', () => {
    expect(visits.map((b) => b.customerId).sort()).toEqual([...lapsed].sort());
    expect(visits.every((b) => b.status === 'completed' && b.endsAt < sixMonthsBefore)).toBe(true);
  });

  test('keeps lapsed patients out of recent history and the demo week', () => {
    const recent = [...planHistory(WEDNESDAY_NOON), ...week];
    expect(recent.some((b) => lapsed.has(b.customerId))).toBe(false);
  });
});

describe('withMissed', () => {
  const plan = withMissed([...planHistory(WEDNESDAY_NOON), ...week], WEDNESDAY_NOON);
  const missed = CUSTOMERS.filter((c) => c.missedLast).map((c) => c.id);

  test("each FTA patient's last appointment is a no-show, with nothing booked after it", () => {
    for (const id of missed) {
      const theirs = plan
        .filter((b) => b.customerId === id && b.status !== 'cancelled')
        .sort((a, b) => +b.startsAt - +a.startsAt);
      expect(theirs[0]?.status).toBe('no_show');
      expect(theirs[0]!.endsAt < WEDNESDAY_NOON).toBe(true);
    }
  });
});

describe('withCancellations', () => {
  test('cancels a few appointments ahead, and nothing in the past', () => {
    const planned = withCancellations(week, WEDNESDAY_NOON);
    const cancelled = planned.filter((b) => b.status === 'cancelled');
    expect(cancelled).toHaveLength(3);
    expect(cancelled.every((b) => b.startsAt > WEDNESDAY_NOON)).toBe(true);
  });
});
