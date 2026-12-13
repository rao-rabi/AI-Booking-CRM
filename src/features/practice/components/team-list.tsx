import { Plus } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';

import type { Clinician } from '../data/practice-repo';
import type { Weekday } from '@/shared/lib/time/weekly-hours';
import { ClinicianCard } from './clinician-card';
import { ClinicianDialog } from './clinician-dialog';

/** The practice's clinicians, with their GDC registration and hours. */
type Props = { team: Clinician[]; canEdit: boolean; today: Weekday };

export function TeamList({ team, canEdit, today }: Props) {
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
          <ClinicianCard key={c.id} clinician={c} canEdit={canEdit} today={today} />
        ))}
      </ul>
    </div>
  );
}
