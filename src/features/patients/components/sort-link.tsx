import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import Link from 'next/link';

import type { ListQuery, PatientSort, SortDirection } from '../data/patient-list-repo';
import { listHref } from './list-href';

// The first click shows what staff usually want: A to Z, most recently seen, soonest next.
const FIRST: Record<PatientSort, SortDirection> = { name: 'asc', last: 'desc', next: 'asc' };

const ORDER_NAMES: Record<PatientSort, Record<SortDirection, string>> = {
  name: { asc: 'A to Z', desc: 'Z to A' },
  last: { asc: 'oldest first', desc: 'newest first' },
  next: { asc: 'soonest first', desc: 'latest first' },
};

type Props = { query: ListQuery; sort: PatientSort; label: string; shortLabel: string };

/** A column title that sorts the list by that column, and flips the order when clicked again. */
export function SortLink({ query, sort, label, shortLabel }: Props) {
  const current = query.sort === sort;
  const dir: SortDirection = current ? (query.dir === 'asc' ? 'desc' : 'asc') : FIRST[sort];
  const Icon = !current ? ArrowUpDown : query.dir === 'asc' ? ArrowUp : ArrowDown;
  return (
    <Link
      href={listHref(query, { sort, dir })}
      aria-label={`Sort by ${label.toLowerCase()}, ${ORDER_NAMES[sort][dir]}`}
      className="group/sort -mx-1 inline-flex h-8 items-center gap-1 rounded-md px-1 whitespace-nowrap outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[current=true]:text-foreground"
      data-current={current}
    >
      <span className="md:hidden">{shortLabel}</span>
      <span className="hidden md:inline">{label}</span>
      <Icon
        className="size-3.5 opacity-60 transition-opacity group-hover/sort:opacity-100"
        aria-hidden="true"
      />
    </Link>
  );
}
