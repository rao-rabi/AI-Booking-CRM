import { workingWindows } from '@/features/availability';
import type { WeeklyHours } from '@/shared/lib/db/schema/columns';
import { addDays, weekdayOf } from '@/shared/lib/time/zoned';

import type { DailyRow, ServiceRevenue, StaffLoad } from '../data/insights-repo';

export type Metric = { value: number; previous: number; spark: number[] };
export type TrendPoint = { day: string; booked: number; attended: number };
export type Utilisation = {
  id: string;
  name: string;
  colour: string;
  rate: number;
  bookedMin: number;
  availableMin: number;
};

export type Dashboard = {
  from: string;
  to: string;
  appointments: Metric;
  revenuePence: Metric;
  newPatients: Metric;
  /** Percentage of finished appointments that were FTA (failed to attend). */
  ftaRate: Metric;
  /** Daily points for short periods; weekly for 90 days, where daily lines turn to noise. */
  trend: TrendPoint[];
  trendBy: 'day' | 'week';
  attendance: { attended: number; missed: number; cancelled: number; upcoming: number };
  services: ServiceRevenue[];
  utilisation: Utilisation[];
};

export type DashboardInput = {
  days: number;
  today: string;
  timeZone: string;
  openingHours: WeeklyHours;
  /** Rows for the previous period and the current one, oldest first; missing days had nothing. */
  daily: DailyRow[];
  newPatients: { day: string; count: number }[];
  services: ServiceRevenue[];
  staffLoad: StaffLoad[];
};

const EMPTY: Omit<DailyRow, 'day'> = {
  booked: 0,
  attended: 0,
  missed: 0,
  cancelled: 0,
  revenuePence: 0,
};

const dates = (from: string, days: number) =>
  Array.from({ length: days }, (_, i) => addDays(from, i));
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** FTA as a whole percentage of appointments that were due and are now finished. */
function ftaPercent(rows: DailyRow[]): number {
  const missed = sum(rows.map((r) => r.missed));
  const finished = missed + sum(rows.map((r) => r.attended));
  return finished === 0 ? 0 : Math.round((missed / finished) * 100);
}

/** Sums days into Monday-first weeks, each point dated by its first day in the period. */
function byWeek(points: TrendPoint[]): TrendPoint[] {
  const weeks: TrendPoint[] = [];
  for (const point of points) {
    const last = weeks.at(-1);
    if (last && weekdayOf(point.day) !== 'mon') {
      last.booked += point.booked;
      last.attended += point.attended;
    } else weeks.push({ ...point });
  }
  return weeks;
}

function metric(current: number[], previous: number[]): Metric {
  return { value: sum(current), previous: sum(previous), spark: current };
}

function utilisationOf(input: DashboardInput, days: string[]): Utilisation[] {
  const schedule = {
    timeZone: input.timeZone,
    openingHours: input.openingHours,
    staff: [],
    bookings: [],
  };
  return input.staffLoad.map((member) => {
    const availableMin = sum(
      days.flatMap((day) =>
        workingWindows(schedule, member, day).map(
          (w) => (w.endsAt.getTime() - w.startsAt.getTime()) / 60_000,
        ),
      ),
    );
    const rate =
      availableMin === 0 ? 0 : Math.min(100, Math.round((member.bookedMin / availableMin) * 100));
    const { id, name, colour, bookedMin } = member;
    return { id, name, colour, bookedMin, availableMin, rate };
  });
}

/** The Overview's figures for the last `days` days up to today, compared with the period before. */
export function buildDashboard(input: DashboardInput): Dashboard {
  const from = addDays(input.today, 1 - input.days);
  const current = dates(from, input.days);
  const previous = dates(addDays(from, -input.days), input.days);
  const byDay = new Map(input.daily.map((row) => [row.day, row]));
  const rowsOf = (days: string[]) => days.map((day) => ({ ...EMPTY, ...byDay.get(day), day }));
  const now = rowsOf(current);
  const before = rowsOf(previous);
  const joined = new Map(input.newPatients.map((row) => [row.day, row.count]));
  const joinedOn = (days: string[]) => days.map((day) => joined.get(day) ?? 0);

  const attended = sum(now.map((r) => r.attended));
  const missed = sum(now.map((r) => r.missed));
  const booked = sum(now.map((r) => r.booked));
  const daily = now.map(({ day, booked: b, attended: a }) => ({ day, booked: b, attended: a }));
  const weekly = input.days > 31;
  return {
    from,
    to: input.today,
    appointments: metric(
      now.map((r) => r.booked),
      before.map((r) => r.booked),
    ),
    revenuePence: metric(
      now.map((r) => r.revenuePence),
      before.map((r) => r.revenuePence),
    ),
    newPatients: metric(joinedOn(current), joinedOn(previous)),
    ftaRate: {
      value: ftaPercent(now),
      previous: ftaPercent(before),
      spark: now.map((r) => r.missed),
    },
    trend: weekly ? byWeek(daily) : daily,
    trendBy: weekly ? 'week' : 'day',
    attendance: {
      attended,
      missed,
      cancelled: sum(now.map((r) => r.cancelled)),
      upcoming: booked - attended - missed,
    },
    services: input.services,
    utilisation: utilisationOf(input, current),
  };
}
