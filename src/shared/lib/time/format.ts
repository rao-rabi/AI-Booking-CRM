import { cachedFormatter } from './zoned';

/**
 * A calendar date ('2026-12-12') in British English, e.g. { weekday: 'short', day: 'numeric' }.
 * Dates are calendar days, not instants, so they are formatted at noon UTC.
 */
export function formatDate(date: string, options: Intl.DateTimeFormatOptions): string {
  // en-GB in ICU writes "Sept"; UK practices write "Sep".
  return cachedFormatter('en-GB', { ...options, timeZone: 'UTC' })
    .format(new Date(`${date}T12:00:00Z`))
    .replace(/\bSept\b/, 'Sep');
}

/** "Sat 12 Dec 2026", the way UK practices write dates, whatever the browser's language. */
export function ukDate(date: string): string {
  return formatDate(date, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).replace(',', '');
}
