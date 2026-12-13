import { findFreeSlots } from '@/features/availability';
import { addDays, clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import type { Answer, Lookups } from '../../data/answer';
import type { Question } from '../../data/question';
import { resolveDay } from '../resolve-day';
import { dayLabel, rangeLabel } from './format';

type SlotQuestion = Extract<Question, { kind: 'free_slots' }>;

const SHOWN = 8;
const NOON = 12 * 60;

/** Real free times from the diary, computed by the same rules the booking form uses. */
export async function freeSlotsAnswer(q: SlotQuestion, lookups: Lookups): Promise<Answer> {
  const { from, days } = resolveDay(q.day, lookups.today);
  const diary = await lookups.diary(from, days);
  // No treatment named: the shortest one shows every gap that could take anything.
  const service =
    diary.services.find((s) => s.id === q.service) ??
    [...diary.services].sort((a, b) => a.durationMin - b.durationMin)[0];
  if (!service) return { kind: 'text', text: 'Add a treatment first, then I can find free times.' };
  const staff = q.clinician ? diary.staff.filter((s) => s.id === q.clinician) : diary.staff;
  const names = new Map(diary.staff.map((s) => [s.id, s.name]));

  const rows = [];
  for (let day = 0; day < days && rows.length < SHOWN; day++) {
    const date = addDays(from, day);
    for (const slot of findFreeSlots({ ...diary, staff }, service, date, lookups.now)) {
      const minute = minuteOfDay(slot.startsAt, diary.timeZone);
      if (q.part === 'morning' && minute >= NOON) continue;
      if (q.part === 'afternoon' && minute < NOON) continue;
      rows.push({
        primary: `${dayLabel(date)} · ${clockTime(minute)}`,
        secondary: names.get(slot.staffId) ?? '',
        href: `/schedule?view=day&date=${date}&new=1`,
      });
      if (rows.length === SHOWN) break;
    }
  }
  const range = rangeLabel(from, days, lookups.today, addDays(from, days - 1));
  return {
    kind: 'rows',
    title: `Free for ${service.name.toLowerCase()} (${service.durationMin} min), ${range}`,
    rows,
    empty: `No free times ${range}. Try another day or clinician.`,
    link: { href: `/schedule?view=week&date=${from}`, label: 'Open the diary' },
  };
}
