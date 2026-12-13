import type { ListQuery } from '../data/patient-list-repo';
import type { PatientRow as Patient } from '../data/patient-repo';
import { NoPatients } from './no-patients';
import { PatientRow, ROW_COLUMNS } from './patient-row';
import { SortLink } from './sort-link';

type Props = { rows: Patient[]; query: ListQuery; timeZone: string };

/** The list as a grid of rows: columns on wide screens, compact cards on phones. */
export function PatientTable({ rows, query, timeZone }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div
        className={`flex items-center gap-4 border-b bg-muted/60 px-4 py-1.5 text-xs font-medium text-muted-foreground md:grid md:px-5 ${ROW_COLUMNS}`}
      >
        <span className="md:hidden">Sort by</span>
        <SortLink query={query} sort="name" label="Patient" shortLabel="Name" />
        <span className="hidden md:block">Contact</span>
        <SortLink query={query} sort="last" label="Last visit" shortLabel="Last" />
        <SortLink query={query} sort="next" label="Next appointment" shortLabel="Next" />
        <span className="hidden md:block">Status</span>
      </div>
      {rows.length > 0 ? (
        <ul className="divide-y">
          {rows.map((patient, index) => (
            <PatientRow key={patient.id} patient={patient} index={index} timeZone={timeZone} />
          ))}
        </ul>
      ) : (
        <NoPatients query={query} />
      )}
    </div>
  );
}
