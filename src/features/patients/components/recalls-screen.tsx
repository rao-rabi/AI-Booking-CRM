import { Molly } from '@/shared/components/molly/molly';

import { RECALL_MONTHS } from '../data/patient-filters';
import type { RecallGroups } from '../use-cases/group-recalls';
import { RecallSection } from './recall-section';
import { RecallSummary } from './recall-summary';

type Props = { groups: RecallGroups; now: Date; timeZone: string };

/** The recall call list: who is due a check-up, most urgent first. */
export function RecallsScreen({ groups, now, timeZone }: Props) {
  const total = groups.overdue.length + groups.dueSoon.length + groups.comingUp.length;
  const shared = { now, timeZone };
  return (
    <div className="flex flex-col gap-6">
      <RecallSummary groups={groups} />
      {total === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border bg-card px-6 py-12 text-center">
          <Molly pose="sleep" className="size-28" />
          <h2 className="text-lg font-semibold">Everyone is up to date</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Nobody is due a check-up in the next two months. Patients appear here once they pass
            their recall interval, {RECALL_MONTHS} months unless their clinician set another.
          </p>
        </div>
      ) : null}
      <RecallSection
        id="overdue"
        title="Overdue"
        hint="Past their recall date with nothing booked"
        recalls={groups.overdue}
        {...shared}
      />
      <RecallSection
        id="due-soon"
        title="Due in the next 30 days"
        hint="A good time for a reminder"
        recalls={groups.dueSoon}
        {...shared}
      />
      <RecallSection
        id="coming-up"
        title="Coming up"
        hint="Due within two months"
        recalls={groups.comingUp}
        {...shared}
      />
    </div>
  );
}
