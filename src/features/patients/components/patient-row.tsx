import { AlertTriangle, ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { formatUkPhone } from '@/shared/lib/validation/uk-phone';

import type { PatientRow as Patient } from '../data/patient-repo';
import { patientStatus } from '../data/patient-status';
import { PatientAvatar } from './patient-avatar';
import { PatientTypeBadge } from './patient-type-badge';
import { StatusPill } from './status-pill';
import { lastVisitLabel, nextVisitLabel } from './visit-labels';

export const ROW_COLUMNS =
  'md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.2fr)_8.5rem_1.25rem]';

// A short stagger on the first rows only: a full page fading in one by one would feel slow.
const DELAYS = ['', '[animation-delay:30ms]', '[animation-delay:60ms]', '[animation-delay:90ms]'];

type Props = { patient: Patient; index: number; timeZone: string };

/** One patient in the list. Hover and focus only move or fade layers, so it stays smooth. */
export function PatientRow({ patient: p, index, timeZone }: Props) {
  const contact = p.phone ? formatUkPhone(p.phone) : (p.email ?? '—');
  const last = lastVisitLabel(p.lastVisit, timeZone);
  const next = nextVisitLabel(p.nextVisit, timeZone);
  const status = patientStatus(p);
  return (
    <li className={`group animate-rise ${DELAYS[Math.min(index, DELAYS.length - 1)]}`}>
      <Link
        href={`/patients/${p.id}`}
        className={`relative isolate grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-3 outline-none md:gap-4 md:px-5 ${ROW_COLUMNS}`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-accent/70 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-has-focus-visible:opacity-100"
        />
        <span
          aria-hidden="true"
          className="absolute inset-y-2 left-0 w-1 scale-y-0 rounded-r-full bg-primary transition-transform duration-200 ease-out group-hover:scale-y-100 group-has-focus-visible:scale-y-100"
        />
        <span className="flex min-w-0 items-center gap-3">
          <PatientAvatar
            id={p.id}
            name={p.name}
            className="transition-transform duration-200 group-hover:scale-105"
          />
          <span className="flex min-w-0 flex-col">
            <span className="flex items-center gap-2">
              <span className="truncate font-medium">{p.name}</span>
              {p.allergyCount > 0 ? (
                <AlertTriangle
                  className="size-4 shrink-0 text-destructive"
                  aria-label={`${p.allergyCount} ${p.allergyCount === 1 ? 'allergy' : 'allergies'} recorded`}
                />
              ) : null}
              <span className="hidden sm:contents">
                <PatientTypeBadge type={p.patientType} />
              </span>
            </span>
            <span className="truncate text-xs text-muted-foreground md:hidden">
              {p.nextVisit ? `Next ${next}` : `Last seen ${last}`}
            </span>
          </span>
        </span>
        <span className="hidden truncate text-sm text-muted-foreground md:block">{contact}</span>
        <span className="hidden text-sm tabular-nums md:block">{last}</span>
        <span className="hidden text-sm tabular-nums md:block">{next}</span>
        {/* On a phone only the statuses that need action earn the space. */}
        <span className={status === 'current' ? 'hidden md:block' : undefined}>
          <StatusPill status={status} />
        </span>
        <ChevronRight
          className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary"
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}
