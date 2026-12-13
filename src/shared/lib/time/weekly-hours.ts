import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Weekday = (typeof WEEKDAYS)[number];
export const WEEKDAY_NAMES: Record<Weekday, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Working hours from the form's `monOpens`, `monCloses`… fields. A day with both blank is a
 * day off; anything else must be a valid 24-hour range. Returns the day that is wrong.
 */
export function hoursFromForm(
  form: Record<string, unknown>,
): { ok: true; hours: WeeklyHours } | { ok: false; day: Weekday } {
  const hours: WeeklyHours = {};
  for (const day of WEEKDAYS) {
    const opens = String(form[`${day}Opens`] ?? '');
    const closes = String(form[`${day}Closes`] ?? '');
    if (!opens && !closes) continue;
    if (!TIME.test(opens) || !TIME.test(closes) || opens >= closes) return { ok: false, day };
    hours[day] = [{ opens, closes }];
  }
  return { ok: true, hours };
}

/** "Mon–Fri 08:30–17:30" style summary, one line per distinct shift. */
export function summariseHours(hours: WeeklyHours): string[] {
  const groups = new Map<string, Weekday[]>();
  for (const day of WEEKDAYS) {
    const shift = hours[day]?.[0];
    if (!shift) continue;
    const key = `${shift.opens}–${shift.closes}`;
    groups.set(key, [...(groups.get(key) ?? []), day]);
  }
  const short = (day: Weekday) => WEEKDAY_NAMES[day].slice(0, 3);
  return [...groups].map(([time, days]) => {
    const consecutive = days.every(
      (d, i) => i === 0 || WEEKDAYS.indexOf(d) === WEEKDAYS.indexOf(days[i - 1]!) + 1,
    );
    const label =
      days.length > 2 && consecutive
        ? `${short(days[0]!)}–${short(days.at(-1)!)}`
        : days.map(short).join(', ');
    return `${label} ${time}`;
  });
}

/** "Working today, 08:30–17:30" or "Off today", for a clinician's card. */
export function todayLine(hours: WeeklyHours, today: Weekday): { working: boolean; text: string } {
  const shifts = hours[today] ?? [];
  if (shifts.length === 0) return { working: false, text: 'Off today' };
  return {
    working: true,
    text: `Working today, ${shifts.map((s) => `${s.opens}–${s.closes}`).join(', ')}`,
  };
}
