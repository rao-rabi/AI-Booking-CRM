import { formatDate, ukDate } from '@/shared/lib/time/format';
import { addDays } from '@/shared/lib/time/zoned';

export const UPCOMING = { key: 'upcoming', label: 'Coming up' };

/** "December 2026", for a calendar date like '2026-12-08'. */
export const monthGroup = (date: string) => ({
  key: date.slice(0, 7),
  label: formatDate(date, { month: 'long', year: 'numeric' }),
});

/** "Today", "Yesterday" or "Tue 8 Dec 2026". */
export function dayGroup(date: string, today: string) {
  if (date === today) return { key: date, label: 'Today' };
  if (date === addDays(today, -1)) return { key: date, label: 'Yesterday' };
  return { key: date, label: ukDate(date) };
}
