import Link from 'next/link';

import { Molly } from '@/shared/components/molly/molly';

import type { PatientView } from '../data/patient-filters';
import type { ListQuery } from '../data/patient-list-repo';
import { listHref } from './list-href';

const ALL_CLEAR: Record<PatientView, string> = {
  all: 'No patients yet. Add your first one to start booking.',
  recall: 'Nobody is past their recall date: everyone is booked in or not yet due.',
  upcoming: 'Nobody has an appointment ahead yet.',
  missed: 'No missed appointments waiting to be rebooked.',
  archived:
    'No archived patients. Archive a patient from their record when they leave the practice.',
};

/** An empty list says why it's empty, and how to get back to everyone. */
export function NoPatients({ query }: { query: ListQuery }) {
  const searching = query.q !== '';
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <Molly pose={searching ? 'think' : 'sleep'} className="size-24" />
      <p className="max-w-sm text-sm text-muted-foreground" role="status">
        {searching ? `No patients match “${query.q}”.` : ALL_CLEAR[query.view]}
      </p>
      {searching || query.view !== 'all' ? (
        <Link
          href={listHref(query, { q: '', view: 'all' })}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Show all patients
        </Link>
      ) : null}
    </div>
  );
}
