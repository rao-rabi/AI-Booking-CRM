import { describe, expect, it } from 'vitest';

import type { DailyRow } from '../data/insights-repo';
import { buildDashboard, type DashboardInput } from './build-dashboard';

const row = (day: string, values: Partial<DailyRow>): DailyRow => ({
  day,
  booked: 0,
  attended: 0,
  missed: 0,
  cancelled: 0,
  revenuePence: 0,
  ...values,
});

const input = (overrides: Partial<DashboardInput> = {}): DashboardInput => ({
  days: 7,
  today: '2026-12-13',
  timeZone: 'Europe/London',
  openingHours: {
    mon: [{ opens: '09:00', closes: '17:00' }],
    tue: [{ opens: '09:00', closes: '17:00' }],
  },
  daily: [],
  newPatients: [],
  services: [],
  staffLoad: [],
  ...overrides,
});

describe('buildDashboard', () => {
  it('totals the period and compares it with the one before', () => {
    const dashboard = buildDashboard(
      input({
        daily: [
          row('2026-12-01', { booked: 4, attended: 4, revenuePence: 20_000 }),
          row('2026-12-07', { booked: 6, attended: 5, missed: 1, revenuePence: 30_000 }),
          row('2026-12-08', { booked: 3, attended: 2, cancelled: 2, revenuePence: 9_000 }),
        ],
        newPatients: [{ day: '2026-12-10', count: 2 }],
      }),
    );

    expect(dashboard.from).toBe('2026-12-07');
    expect(dashboard.appointments).toMatchObject({ value: 9, previous: 4 });
    expect(dashboard.revenuePence).toMatchObject({ value: 39_000, previous: 20_000 });
    expect(dashboard.newPatients.value).toBe(2);
    expect(dashboard.ftaRate).toMatchObject({ value: 13, previous: 0 });
    expect(dashboard.attendance).toEqual({ attended: 7, missed: 1, cancelled: 2, upcoming: 1 });
  });

  it('fills days with no appointments so the trend has one point per day', () => {
    const dashboard = buildDashboard(input());

    expect(dashboard.trend).toHaveLength(7);
    expect(dashboard.trend[0]).toEqual({ day: '2026-12-07', booked: 0, attended: 0 });
    expect(dashboard.appointments.spark).toEqual([0, 0, 0, 0, 0, 0, 0]);
    expect(dashboard.ftaRate.value).toBe(0);
  });

  it('groups a 90-day trend into Monday-first weeks', () => {
    const dashboard = buildDashboard(
      input({
        days: 90,
        daily: [row('2026-12-07', { booked: 2 }), row('2026-12-13', { booked: 3 })],
      }),
    );

    expect(dashboard.trendBy).toBe('week');
    expect(dashboard.trend[0]?.day).toBe('2026-09-15');
    expect(dashboard.trend.at(-1)).toEqual({ day: '2026-12-07', booked: 5, attended: 0 });
  });

  it('measures booked time against the hours a clinician works inside opening hours', () => {
    const dashboard = buildDashboard(
      input({
        staffLoad: [
          {
            id: 's1',
            name: 'Dr Hughes',
            colour: '#257de0',
            workingHours: {
              mon: [{ opens: '09:00', closes: '13:00' }],
              sat: [{ opens: '09:00', closes: '12:00' }],
            },
            bookedMin: 120,
          },
        ],
      }),
    );

    // Only Monday counts: the practice is closed on Saturday.
    expect(dashboard.utilisation[0]).toMatchObject({ availableMin: 240, rate: 50 });
  });

  it('reports no utilisation for a clinician with no working hours', () => {
    const dashboard = buildDashboard(
      input({
        staffLoad: [{ id: 's2', name: 'Locum', colour: '#000', workingHours: {}, bookedMin: 30 }],
      }),
    );

    expect(dashboard.utilisation[0]?.rate).toBe(0);
  });
});
