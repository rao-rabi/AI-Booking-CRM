import { Pencil, Plus } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';

import type { Clinician } from '../data/practice-repo';
import { summariseHours } from '../data/weekly-hours';
import { ClinicianDialog } from './clinician-dialog';
import { ROLE_LABELS } from './role-labels';

/** The practice's clinicians, with their GDC registration and hours. */
export function TeamList({ team, canEdit }: { team: Clinician[]; canEdit: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="sr-only">Team</h2>
          <p className="text-sm text-muted-foreground">
            {canEdit
              ? 'Clinicians who see patients, and when.'
              : 'Only the practice owner can change the team.'}
          </p>
        </div>
        {canEdit ? (
          <ClinicianDialog
            trigger={
              <Button className="h-10">
                <Plus /> Add clinician
              </Button>
            }
          />
        ) : null}
      </div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {team.map((c) => (
          <li key={c.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:p-5">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-1.5 size-3 shrink-0 rounded-full"
                style={{ backgroundColor: c.colour }}
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-muted-foreground">
                  {ROLE_LABELS[c.role]}
                  {c.gdcNumber ? ` · GDC ${c.gdcNumber}` : ' · GDC number not added'}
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
            <ul className="text-sm">
              {summariseHours(c.workingHours).map((line) => (
                <li key={line} className="tabular-nums">
                  {line}
                </li>
              ))}
              {summariseHours(c.workingHours).length === 0 ? (
                <li className="text-muted-foreground">No working hours set</li>
              ) : null}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
