import { describe, expect, test } from 'vitest';

import type { DayBooking } from '../data/day-schedule';
import { summariseDay } from './summarise-day';

const booking = (id: string, start: string, status: DayBooking['status']): DayBooking => ({
  id,
  staffId: 'hughes',
  customerId: 'sam',
  serviceId: 'check-up',
  patientName: 'Sam',
  serviceName: 'Check-up',
  startsAt: new Date(`2026-06-01T${start}:00Z`),
  endsAt: new Date(new Date(`2026-06-01T${start}:00Z`).getTime() + 30 * 60_000),
  bufferMin: 0,
  status,
});

const NOW = new Date('2026-06-01T11:00:00Z');

describe('summariseDay', () => {
  test('counts the day and lists who is next, earliest first', () => {
    const summary = summariseDay(
      [
        booking('late', '15:00', 'confirmed'),
        booking('done', '09:00', 'completed'),
        booking('fta', '10:00', 'no_show'),
        booking('soon', '11:15', 'pending'),
        booking('now', '10:45', 'confirmed'),
      ],
      NOW,
    );

    expect(summary).toMatchObject({ total: 5, upcoming: 3, pending: 1, attended: 1, missed: 1 });
    expect(summary.next.map((b) => b.id)).toEqual(['now', 'soon', 'late']);
  });

  test('handles a quiet day', () => {
    expect(summariseDay([], NOW)).toEqual({
      total: 0,
      upcoming: 0,
      pending: 0,
      attended: 0,
      missed: 0,
      next: [],
    });
  });
});
