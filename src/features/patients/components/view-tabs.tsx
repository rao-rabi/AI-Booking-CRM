import Link from 'next/link';

import { PATIENT_VIEWS, type PatientView } from '../data/patient-filters';
import type { ListQuery } from '../data/patient-list-repo';
import { listHref } from './list-href';

const LABELS: Record<PatientView, string> = {
  all: 'All',
  recall: 'Due for recall',
  upcoming: 'Booked in',
  missed: 'Missed',
  archived: 'Archived',
};

type Props = { query: ListQuery; counts: Record<PatientView, number> };

/** Which patients the list shows, as links so the choice lives in the URL. */
export function ViewTabs({ query, counts }: Props) {
  return (
    <nav aria-label="Patient lists" className="-mx-1 overflow-x-auto px-1 pb-1">
      <ul className="inline-flex gap-1 rounded-xl bg-muted p-1">
        {PATIENT_VIEWS.map((view) => (
          <li key={view}>
            <Link
              href={listHref(query, { view })}
              aria-current={query.view === view ? 'page' : undefined}
              className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-sm"
            >
              {LABELS[view]}
              <span className="rounded-full bg-background px-1.5 text-xs tabular-nums">
                {counts[view]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
