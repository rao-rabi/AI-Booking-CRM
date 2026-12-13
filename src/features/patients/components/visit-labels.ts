import { formatDate } from '@/shared/lib/time/format';
import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';

import { retainUntil } from '../use-cases/retention';

/** "2 Nov 2026": when a patient was last seen. */
export function lastVisitLabel(at: Date | null, timeZone: string): string {
  return at
    ? formatDate(localDate(at, timeZone), { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';
}

/** "Thu 17 Dec, 09:30": what the front desk needs to know about the next appointment. */
export function nextVisitLabel(at: Date | null, timeZone: string): string {
  if (!at) return '—';
  const day = formatDate(localDate(at, timeZone), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  return `${day.replace(',', '')}, ${clockTime(minuteOfDay(at, timeZone))}`;
}

/** "14 Mar 2037": the earliest the record may be destroyed, or null if never treated. */
export function keepUntilLabel(
  patient: { lastTreatedAt: Date | null; dateOfBirth: string | null },
  timeZone: string,
): string | null {
  if (!patient.lastTreatedAt) return null;
  const until = retainUntil(localDate(patient.lastTreatedAt, timeZone), patient.dateOfBirth);
  return formatDate(until, { day: 'numeric', month: 'short', year: 'numeric' });
}
