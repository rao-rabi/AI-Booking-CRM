import { addDays, type Weekday, weekdayOf } from '@/shared/lib/time/zoned';

import type { Day, Period } from '../data/question';

const WEEK: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export type DayRange = { from: string; days: number };

const mondayOf = (date: string) => addDays(date, -WEEK.indexOf(weekdayOf(date)));

/** A spoken day ("tomorrow", "fri", "next week") as dates, worked out in code, not by the model. */
export function resolveDay(day: Day, today: string): DayRange {
  if (day === 'today') return { from: today, days: 1 };
  if (day === 'tomorrow') return { from: addDays(today, 1), days: 1 };
  if (day === 'soon') return { from: today, days: 7 };
  const monday = mondayOf(today);
  if (day === 'this_week') return { from: today, days: 7 - WEEK.indexOf(weekdayOf(today)) };
  if (day === 'next_week') return { from: addDays(monday, 7), days: 7 };
  // A weekday means the next one, today included.
  const ahead = (WEEK.indexOf(day) - WEEK.indexOf(weekdayOf(today)) + 7) % 7;
  return { from: addDays(today, ahead), days: 1 };
}

/** A reporting period, up to and including today. */
export function resolvePeriod(period: Period, today: string): DayRange {
  if (period === 'today') return { from: today, days: 1 };
  if (period === 'this_week') {
    const monday = mondayOf(today);
    return { from: monday, days: WEEK.indexOf(weekdayOf(today)) + 1 };
  }
  const monthStart = `${today.slice(0, 8)}01`;
  if (period === 'this_month') return { from: monthStart, days: Number(today.slice(8)) };
  const lastStart = `${addDays(monthStart, -1).slice(0, 8)}01`;
  return { from: lastStart, days: Number(addDays(monthStart, -1).slice(8)) };
}
