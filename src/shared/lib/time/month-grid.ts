import { addDays, weekdayOf } from './zoned';

const ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

/** Column headings for a Monday-first calendar. */
export const WEEKDAY_INITIALS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** Six Monday-first weeks covering the month ('2026-12'), as UK calendars show them. */
export function monthGrid(month: string): string[] {
  const first = `${month}-01`;
  const start = addDays(first, -ORDER.indexOf(weekdayOf(first)));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
