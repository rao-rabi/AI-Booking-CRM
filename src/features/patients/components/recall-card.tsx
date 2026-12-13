import { CalendarPlus, Mail, Phone } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/shared/components/ui/badge';
import { formatUkPhone } from '@/shared/lib/validation/uk-phone';

import type { RecallRow } from '../data/recall-repo';
import { recallLabel } from '../data/recall-choices';
import { weeksOverdue } from '../use-cases/group-recalls';
import { PatientAvatar } from './patient-avatar';
import { PatientTypeBadge } from './patient-type-badge';
import { lastVisitLabel } from './visit-labels';

type Props = { recall: RecallRow; now: Date; timeZone: string };

const ACTION =
  'inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring';

function DuePill({ due, now, timeZone }: { due: Date; now: Date; timeZone: string }) {
  if (due < now) {
    const weeks = weeksOverdue(due, now);
    const late = weeks === 0 ? 'Overdue' : `${weeks} ${weeks === 1 ? 'week' : 'weeks'} overdue`;
    return <Badge variant="danger">{late}</Badge>;
  }
  return <Badge variant="warning">Due {lastVisitLabel(due, timeZone)}</Badge>;
}

/** One patient to recall: who, why now, and the three ways to get them booked. */
export function RecallCard({ recall: r, now, timeZone }: Props) {
  return (
    <li className="flex animate-rise flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center">
      <Link
        href={`/patients/${r.id}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <PatientAvatar id={r.id} name={r.name} />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate font-semibold hover:underline">{r.name}</span>
            <PatientTypeBadge type={r.patientType} />
          </span>
          <span className="text-xs text-muted-foreground">
            Last seen {lastVisitLabel(r.lastVisit, timeZone)} · {recallLabel(r.recallMonths)}
          </span>
        </span>
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        <DuePill due={r.recallDue} now={now} timeZone={timeZone} />
        {r.phone ? (
          <a href={`tel:${r.phone}`} className={ACTION} aria-label={`Call ${r.name}`}>
            <Phone className="size-4" aria-hidden="true" />
            <span className="hidden lg:inline">{formatUkPhone(r.phone)}</span>
          </a>
        ) : null}
        {r.email ? (
          <a href={`mailto:${r.email}`} className={ACTION} aria-label={`Email ${r.name}`}>
            <Mail className="size-4" aria-hidden="true" />
          </a>
        ) : null}
        <Link
          href="/schedule?new=1"
          className={`${ACTION} border-primary bg-primary text-primary-foreground hover:bg-primary/90`}
        >
          <CalendarPlus className="size-4" aria-hidden="true" />
          Book
        </Link>
      </div>
    </li>
  );
}
