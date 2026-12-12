import { cachedFormatter } from '@/shared/lib/time/zoned';

/** "12 Dec, 09:41" in the practice's time zone, 24-hour as UK practices write it. */
export function receivedAt(at: Date, timeZone: string): string {
  return cachedFormatter('en-GB', {
    timeZone,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
    .format(at)
    .replace(/\bSept\b/, 'Sep');
}
