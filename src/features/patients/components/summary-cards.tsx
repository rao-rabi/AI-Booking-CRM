import { CalendarCheck, CalendarClock, PhoneMissed, UsersRound } from 'lucide-react';

import type { PatientView } from '../data/patient-filters';
import { RECALL_MONTHS } from '../data/patient-filters';
import type { ListQuery } from '../data/patient-list-repo';
import type { PatientSummary } from '../data/patient-summary-repo';
import { listHref } from './list-href';
import { StatCard } from './stat-card';
import { TypeMix } from './type-mix';

type Props = { summary: PatientSummary; query: ListQuery };

const HINTS: Record<Exclude<PatientView, 'all'>, string> = {
  recall: `Last seen over ${RECALL_MONTHS} months ago`,
  upcoming: 'Have an appointment ahead',
  missed: 'Failed to attend, not rebooked',
};

/** The practice at a glance. Each card filters the list below to the patients it counts. */
export function SummaryCards({ summary, query }: Props) {
  const card = (view: PatientView) => ({
    href: listHref(query, { view }),
    active: query.view === view,
    count: summary.views[view],
  });
  const hint = (view: Exclude<PatientView, 'all'>) => (
    <span className="hidden text-xs text-muted-foreground sm:block">{HINTS[view]}</span>
  );
  return (
    <section
      aria-label="Patients at a glance"
      className="grid animate-rise grid-cols-3 gap-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]"
    >
      <StatCard
        {...card('all')}
        label="All patients"
        icon={UsersRound}
        tone="primary"
        className="col-span-3 lg:col-span-1"
      >
        {summary.newThisMonth > 0 ? (
          <span className="w-fit rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
            +{summary.newThisMonth} joined this month
          </span>
        ) : null}
        <TypeMix types={summary.types} />
      </StatCard>
      <StatCard
        {...card('recall')}
        label="Due for recall"
        shortLabel="Recall"
        icon={CalendarClock}
        tone="warning"
      >
        {hint('recall')}
      </StatCard>
      <StatCard
        {...card('upcoming')}
        label="Booked in"
        shortLabel="Booked"
        icon={CalendarCheck}
        tone="success"
      >
        {hint('upcoming')}
      </StatCard>
      <StatCard {...card('missed')} label="Missed" icon={PhoneMissed} tone="danger">
        {hint('missed')}
      </StatCard>
    </section>
  );
}
