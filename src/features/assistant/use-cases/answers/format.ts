import { formatDate } from '@/shared/lib/time/format';
import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';

/** "Fri 18 Dec" for a calendar date. */
export const dayLabel = (date: string) =>
  formatDate(date, { weekday: 'short', day: 'numeric', month: 'short' });

/** "Fri 18 Dec · 09:15" for a moment, in the practice's timezone. */
export const whenLabel = (at: Date, timeZone: string) =>
  `${dayLabel(localDate(at, timeZone))} · ${clockTime(minuteOfDay(at, timeZone))}`;

/** "today", "Fri 18 Dec", or "Fri 18 Dec to Sun 20 Dec" for a range of days. */
export function rangeLabel(from: string, days: number, today: string, to: string): string {
  if (days === 1) return from === today ? 'today' : dayLabel(from);
  return `${dayLabel(from)} to ${dayLabel(to)}`;
}
