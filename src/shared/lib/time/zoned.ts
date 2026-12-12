import type { WeeklyHours } from '../db/schema/columns';

export type Weekday = keyof WeeklyHours;

const WEEKDAYS: Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MINUTE = 60_000;

// Building an Intl formatter costs far more than using one, and the schedule converts
// thousands of times per render, so each (locale, options) pair is built once.
const formatters = new Map<string, Intl.DateTimeFormat>();

export function cachedFormatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    formatters.set(key, formatter);
  }
  return formatter;
}

function offsetMinutes(at: Date, timeZone: string): number {
  const parts = cachedFormatter('en-GB', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(at);
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const local = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour'),
    part('minute'),
  );
  return Math.round((local - Math.floor(at.getTime() / MINUTE) * MINUTE) / MINUTE);
}

/** The instant a wall-clock time happens in a timezone: ('2026-06-01', '09:00', 'Europe/London'). */
export function zonedTime(date: string, time: string, timeZone: string): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  const guess = asUtc - offsetMinutes(new Date(asUtc), timeZone) * MINUTE;
  // Near a clock change the first guess uses the wrong offset; one correction settles it.
  return new Date(asUtc - offsetMinutes(new Date(guess), timeZone) * MINUTE);
}

/** The local calendar date ('2026-06-01') of an instant in a timezone. */
export function localDate(at: Date, timeZone: string): string {
  return cachedFormatter('en-CA', { timeZone }).format(at);
}

export function weekdayOf(date: string): Weekday {
  return WEEKDAYS[new Date(`${date}T12:00:00Z`).getUTCDay()]!;
}

export function addDays(date: string, days: number): string {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function addMinutes(at: Date, minutes: number): Date {
  return new Date(at.getTime() + minutes * MINUTE);
}

/** Minutes since local midnight of an instant in the practice's timezone. */
export function minuteOfDay(at: Date, timeZone: string): number {
  const parts = cachedFormatter('en-GB', {
    timeZone,
    hourCycle: 'h23',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(at);
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return part('hour') * 60 + part('minute');
}

/** "09:05" from 545. */
export function clockTime(minuteOfDayValue: number): string {
  const hours = Math.floor(minuteOfDayValue / 60);
  const minutes = minuteOfDayValue % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
