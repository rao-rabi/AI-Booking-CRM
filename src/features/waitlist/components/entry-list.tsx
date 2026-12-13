import Link from 'next/link';

import { formatDate } from '@/shared/lib/time/format';
import { localDate } from '@/shared/lib/time/zoned';

import type { WaitlistEntry } from '../data/types';
import { RemoveButton } from './remove-button';
import { PART_OF_DAY_LABELS } from './slot-label';

/** Everyone waiting for an earlier appointment, in the order they joined. */
export function EntryList({ entries, timeZone }: { entries: WaitlistEntry[]; timeZone: string }) {
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <Link
              href={`/patients/${entry.customerId}`}
              className="font-medium underline-offset-4 hover:underline"
            >
              {entry.name}
            </Link>
            <p className="text-sm text-muted-foreground">
              {entry.serviceName} · {entry.staffName ?? 'Any clinician'} ·{' '}
              {PART_OF_DAY_LABELS[entry.partOfDay]}
            </p>
            {entry.note ? <p className="text-xs text-muted-foreground">“{entry.note}”</p> : null}
          </div>
          <span className="hidden text-xs text-muted-foreground sm:block">
            Since{' '}
            {formatDate(localDate(entry.createdAt, timeZone), { day: 'numeric', month: 'short' })}
          </span>
          <RemoveButton entryId={entry.id} name={entry.name} />
        </li>
      ))}
    </ul>
  );
}
