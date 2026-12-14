import { addDays } from '@/shared/lib/time/zoned';

import type { Answer, Lookups } from '../../data/answer';
import type { Question } from '../../data/question';
import { resolvePeriod } from '../resolve-day';
import { rangeLabel, whenLabel } from './format';

type ListQuestion = Extract<Question, { kind: 'patient_list' }>;
type StatQuestion = Extract<Question, { kind: 'stat' }>;

const SHOWN = 8;
const LISTS = {
  recall: { title: 'due a check-up', view: 'recall' },
  missed: { title: 'who failed to attend recently', view: 'missed' },
  upcoming: { title: 'with an appointment booked', view: 'upcoming' },
} as const;
const METRICS: Record<StatQuestion['metric'], string> = {
  appointments: 'Appointments',
  new_patients: 'New patients',
  cancellations: 'Cancellations',
  missed: 'Failed to attend (FTA)',
  revenue: 'Estimated revenue',
};

export async function patientListAnswer(q: ListQuestion, lookups: Lookups): Promise<Answer> {
  const { title, view } = LISTS[q.list];
  const { rows, total } = await lookups.patientList(q.list);
  const dateOf = (at: Date | null) => (at ? whenLabel(at, lookups.timeZone) : 'none');
  return {
    kind: 'rows',
    title: `${total} patient${total === 1 ? '' : 's'} ${title}`,
    rows: rows.slice(0, SHOWN).map((p) => ({
      primary: p.name,
      secondary:
        q.list === 'upcoming'
          ? `Next: ${dateOf(p.nextVisit)}`
          : `Last visit: ${dateOf(p.lastVisit)}`,
      href: `/patients/${p.id}`,
    })),
    empty: 'Nobody right now.',
    link: { href: `/patients?view=${view}`, label: 'See them all' },
  };
}

const pounds = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
});

export async function statAnswer(q: StatQuestion, lookups: Lookups): Promise<Answer> {
  const { from, days } = resolvePeriod(q.period, lookups.today);
  const value =
    q.metric === 'revenue'
      ? pounds.format((await lookups.revenuePence(from, days)) / 100)
      : (await lookups.count(q.metric, from, days)).toLocaleString('en-GB');
  return {
    kind: 'stat',
    title: METRICS[q.metric],
    value,
    detail: rangeLabel(from, days, lookups.today, addDays(from, days - 1)),
    note:
      q.metric === 'revenue'
        ? 'Based on completed appointments at treatment list prices. This figure does not show payments received.'
        : undefined,
    link: { href: '/dashboard', label: 'Open the Overview' },
  };
}

export async function waitlistAnswer(lookups: Lookups): Promise<Answer> {
  const { waiting, gaps } = await lookups.waitlist();
  return {
    kind: 'rows',
    title: `${waiting} waiting, ${gaps.length} cancelled slot${gaps.length === 1 ? '' : 's'} to fill`,
    rows: gaps.slice(0, SHOWN).map((gap) => ({
      primary: whenLabel(gap.startsAt, lookups.timeZone),
      secondary: `${gap.clinician} · ${gap.fits} patient${gap.fits === 1 ? '' : 's'} could take it`,
      tone: gap.fits === 0 ? 'warning' : undefined,
    })),
    empty: 'No cancelled slots in the next two weeks.',
    link: { href: '/waiting-list', label: 'Open the waiting list' },
  };
}
