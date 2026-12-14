import { Pencil } from 'lucide-react';

import { ClinicianPhoto } from '@/shared/components/art/clinician-photo';
import { Button } from '@/shared/components/ui/button';

import type { Clinician } from '../data/practice-repo';
import { summariseHours, todayLine, type Weekday } from '@/shared/lib/time/weekly-hours';
import { ClinicianDialog } from './clinician-dialog';
import { PhotoControl } from './photo-control';
import { ROLE_LABELS } from './role-labels';

type Props = { clinician: Clinician; canEdit: boolean; today: Weekday };

/** One clinician: who they are, whether they are in today, and their week. */
export function ClinicianCard({ clinician: c, canEdit, today }: Props) {
  const week = summariseHours(c.workingHours);
  const now = todayLine(c.workingHours, today);
  return (
    <li className="flex animate-rise gap-4 overflow-hidden rounded-2xl border bg-card p-4 md:p-5">
      <span className="relative shrink-0 self-start">
        <ClinicianPhoto name={c.name} photo={c.photo} className="h-24 w-20 rounded-xl" />
        <span
          aria-hidden="true"
          className="absolute -bottom-1 -left-1 size-4 rounded-full border-2 border-card"
          style={{ backgroundColor: c.colour }}
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{c.name}</p>
            <p className="text-sm text-muted-foreground">
              {ROLE_LABELS[c.role]}
              <span className="block text-xs tabular-nums">
                {c.gdcNumber ? `GDC ${c.gdcNumber}` : 'GDC number not added'}
              </span>
            </p>
          </div>
          {canEdit ? (
            <ClinicianDialog
              clinician={c}
              trigger={
                <Button variant="ghost" size="icon" aria-label={`Edit ${c.name}`}>
                  <Pencil />
                </Button>
              }
            />
          ) : null}
        </div>
        <p
          className={`flex w-fit items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${now.working ? 'bg-success-soft text-success' : 'bg-muted text-muted-foreground'}`}
        >
          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
          {now.text}
        </p>
        <ul className="text-sm text-muted-foreground">
          {week.map((line) => (
            <li key={line} className="tabular-nums">
              {line}
            </li>
          ))}
          {week.length === 0 ? <li>No working hours set</li> : null}
        </ul>
        {canEdit ? <PhotoControl staffId={c.id} name={c.name} hasPhoto={c.photo !== null} /> : null}
      </div>
    </li>
  );
}
