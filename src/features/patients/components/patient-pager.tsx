import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { PAGE_SIZE, type ListQuery } from '../data/patient-list-repo';
import { listHref } from './list-href';

const STEP =
  'grid size-10 place-items-center rounded-lg border bg-card transition-transform hover:-translate-y-0.5 hover:bg-accent';

/** "26–40 of 40" with previous and next, for lists longer than one page. */
export function PatientPager({ query, total }: { query: ListQuery; total: number }) {
  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);
  const from = query.page * PAGE_SIZE + 1;
  const to = Math.min(total, (query.page + 1) * PAGE_SIZE);
  if (total === 0) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-2 text-sm">
      <span className="text-muted-foreground tabular-nums" aria-live="polite">
        {from}–{to} of {total} {total === 1 ? 'patient' : 'patients'}
      </span>
      {lastPage > 0 ? (
        <span className="flex gap-2">
          {query.page > 0 ? (
            <Link
              href={listHref(query, { page: query.page - 1 })}
              aria-label="Previous page"
              className={STEP}
            >
              <ChevronLeft className="size-4" />
            </Link>
          ) : null}
          {query.page < lastPage ? (
            <Link
              href={listHref(query, { page: query.page + 1 })}
              aria-label="Next page"
              className={STEP}
            >
              <ChevronRight className="size-4" />
            </Link>
          ) : null}
        </span>
      ) : null}
    </nav>
  );
}
