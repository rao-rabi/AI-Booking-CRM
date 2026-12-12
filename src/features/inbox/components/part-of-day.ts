import { minuteOfDay } from '@/shared/lib/time/zoned';

/** "morning", "afternoon" or "evening" at the practice, for the greeting. */
export function partOfDay(at: Date, timeZone: string): 'morning' | 'afternoon' | 'evening' {
  const hour = Math.floor(minuteOfDay(at, timeZone) / 60);
  return hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
}
