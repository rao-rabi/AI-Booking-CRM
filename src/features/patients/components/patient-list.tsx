import type { ListQuery } from '../data/patient-list-repo';
import type { PatientRow } from '../data/patient-repo';
import type { PatientSummary } from '../data/patient-summary-repo';
import { AddPatientDialog } from './add-patient-dialog';
import { PatientPager } from './patient-pager';
import { PatientSearch } from './patient-search';
import { PatientTable } from './patient-table';
import { SummaryCards } from './summary-cards';
import { ViewTabs } from './view-tabs';

type Props = {
  rows: PatientRow[];
  total: number;
  query: ListQuery;
  summary: PatientSummary;
  timeZone: string;
};

/** The Patients page: the practice at a glance, then the list it filters. */
export function PatientList({ rows, total, query, summary, timeZone }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <SummaryCards summary={summary} query={query} />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <ViewTabs query={query} counts={summary.views} />
        <div className="flex items-center gap-2">
          <PatientSearch query={query} />
          <AddPatientDialog />
        </div>
      </div>
      <PatientTable rows={rows} query={query} timeZone={timeZone} />
      <PatientPager query={query} total={total} />
    </div>
  );
}
