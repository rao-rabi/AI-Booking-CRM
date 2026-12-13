import { AlertTriangle, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import Link from 'next/link';

import { Input } from '@/shared/components/ui/input';
import { ukDate } from '@/shared/lib/time/format';
import { localDate } from '@/shared/lib/time/zoned';

import { PAGE_SIZE, type PatientRow } from '../data/patient-repo';
import { formatUkPhone } from '@/shared/lib/validation/uk-phone';
import { PatientTypeBadge } from './patient-type-badge';

type Props = { rows: PatientRow[]; total: number; q: string; page: number; timeZone: string };

const pageHref = (q: string, page: number) =>
  `/patients?${new URLSearchParams({ ...(q && { q }), ...(page && { page: String(page) }) })}`;

/** The practice's patients: a table on wide screens, stacked cards on phones. */
export function PatientList({ rows, total, q, page, timeZone }: Props) {
  const day = (at: Date | null) => (at ? ukDate(localDate(at, timeZone)) : '—');
  const last = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);
  return (
    <div className="flex flex-col gap-4">
      <form role="search" className="relative max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          name="q"
          defaultValue={q}
          placeholder="Name, phone or email"
          aria-label="Filter patients"
          className="h-10 bg-card pl-9"
        />
      </form>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {total} {total === 1 ? 'patient' : 'patients'}
        {q ? ` matching “${q}”` : ''}
      </p>
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">
        <li
          className="hidden grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-4 bg-muted px-5 py-2.5 text-xs font-medium text-muted-foreground md:grid"
          aria-hidden="true"
        >
          <span>Patient</span>
          <span>Contact</span>
          <span>Type</span>
          <span>Last visit</span>
          <span>Next appointment</span>
        </li>
        {rows.map((p) => (
          <li key={p.id}>
            <Link
              href={`/patients/${p.id}`}
              className="grid gap-1 px-4 py-3 outline-none hover:bg-accent focus-visible:bg-accent md:grid-cols-[2fr_1.5fr_1fr_1fr_1fr] md:items-center md:gap-4 md:px-5"
            >
              <span className="flex items-center gap-2 font-medium">
                {p.name}
                {p.allergyCount > 0 ? (
                  <AlertTriangle
                    className="size-4 text-warning"
                    aria-label={`${p.allergyCount} allergies recorded`}
                  />
                ) : null}
                <span className="md:hidden">
                  <PatientTypeBadge type={p.patientType} />
                </span>
              </span>
              <span className="truncate text-sm text-muted-foreground">
                {p.phone ? formatUkPhone(p.phone) : (p.email ?? '—')}
              </span>
              <span className="hidden md:block">
                <PatientTypeBadge type={p.patientType} />
              </span>
              <span className="text-sm md:contents">
                <span className="md:text-sm">
                  <span className="text-muted-foreground md:hidden">Last visit </span>
                  {day(p.lastVisit)}
                </span>
                <span className="text-muted-foreground md:hidden"> · </span>
                <span className="md:text-sm">
                  <span className="text-muted-foreground md:hidden">Next </span>
                  {day(p.nextVisit)}
                </span>
              </span>
            </Link>
          </li>
        ))}
        {rows.length === 0 ? (
          <li className="px-5 py-10 text-center text-sm text-muted-foreground">
            No patients found.
          </li>
        ) : null}
      </ul>
      {last > 0 ? (
        <nav aria-label="Pages" className="flex items-center justify-end gap-2 text-sm">
          <span className="mr-2 text-muted-foreground">
            Page {page + 1} of {last + 1}
          </span>
          {page > 0 ? (
            <Link
              href={pageHref(q, page - 1)}
              aria-label="Previous page"
              className="grid size-10 place-items-center rounded-md border bg-card hover:bg-accent"
            >
              <ChevronLeft className="size-4" />
            </Link>
          ) : null}
          {page < last ? (
            <Link
              href={pageHref(q, page + 1)}
              aria-label="Next page"
              className="grid size-10 place-items-center rounded-md border bg-card hover:bg-accent"
            >
              <ChevronRight className="size-4" />
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
