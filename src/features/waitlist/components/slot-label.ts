import { formatDate } from '@/shared/lib/time/format';
import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';

/** "Tue 15 Dec, 10:00–10:30": a freed slot, in the practice's time zone. */
export function slotLabel(startsAt: Date, endsAt: Date, timeZone: string): string {
  const day = formatDate(localDate(startsAt, timeZone), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).replace(',', '');
  const from = clockTime(minuteOfDay(startsAt, timeZone));
  const to = clockTime(minuteOfDay(endsAt, timeZone));
  return `${day}, ${from}–${to}`;
}

export const PART_OF_DAY_LABELS = {
  any: 'Any time',
  morning: 'Mornings',
  afternoon: 'Afternoons',
} as const;
