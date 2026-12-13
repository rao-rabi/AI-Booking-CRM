import { addDays } from '@/shared/lib/time/zoned';

import type { Answer, Lookups } from '../../data/answer';
import type { Question } from '../../data/question';
import { resolveDay } from '../resolve-day';
import { rangeLabel, whenLabel } from './format';

type DiaryQuestion = Extract<Question, { kind: 'diary' }>;

const SHOWN = 12;
const STATUS: Record<string, string> = {
  pending: 'pending',
  confirmed: 'confirmed',
  completed: 'done',
  no_show: 'FTA',
  cancelled: 'cancelled',
};

/** Who is booked in, in time order, from the live diary. */
export async function diaryAnswer(q: DiaryQuestion, lookups: Lookups): Promise<Answer> {
  const { from, days } = resolveDay(q.day, lookups.today);
  const diary = await lookups.diary(from, days);
  const names = new Map(diary.staff.map((s) => [s.id, s.name]));
  const booked = diary.bookings
    .filter((b) => b.status !== 'cancelled' && (!q.clinician || b.staffId === q.clinician))
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  const who = q.clinician ? `${names.get(q.clinician) ?? 'That clinician'}'s` : 'The';
  const range = rangeLabel(from, days, lookups.today, addDays(from, days - 1));
  return {
    kind: 'rows',
    title: `${who} diary ${range}: ${booked.length} appointment${booked.length === 1 ? '' : 's'}`,
    rows: booked.slice(0, SHOWN).map((b) => ({
      primary: `${whenLabel(b.startsAt, diary.timeZone)} · ${b.patientName}`,
      secondary: `${b.serviceName} with ${names.get(b.staffId) ?? 'a clinician'} · ${STATUS[b.status] ?? b.status}`,
      href: `/patients/${b.customerId}`,
      tone: b.status === 'pending' ? 'warning' : b.status === 'no_show' ? 'danger' : undefined,
    })),
    empty: `Nothing booked ${range}.`,
    link: {
      href: `/schedule?view=${days > 1 ? 'week' : 'day'}&date=${from}`,
      label: 'Open the diary',
    },
  };
}
