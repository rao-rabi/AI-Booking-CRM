'use client';

import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { WeeklyHoursFields } from '@/shared/components/weekly-hours-fields';
import { onFormSubmit, useSave } from '@/shared/hooks/use-save';
import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

import { saveOpeningHoursAction } from '../api/practice-settings-actions';

/** The practice's opening hours; a day left blank is closed. */
export function OpeningHoursForm({ hours, canEdit }: { hours: WeeklyHours; canEdit: boolean }) {
  const { pending, error, saved, save } = useSave();
  const submit = (form: FormData) => save(() => saveOpeningHoursAction(Object.fromEntries(form)));
  return (
    <form onSubmit={onFormSubmit(submit)} className="flex max-w-lg flex-col gap-4">
      <WeeklyHoursFields
        legend="Leave a day blank when the practice is closed."
        hours={hours}
        labels={{ start: 'opens', end: 'closes' }}
        disabled={!canEdit}
      />
      {canEdit ? (
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending} className="h-10">
            Save opening hours
          </Button>
          <FormStatus error={error} saved={saved} />
        </div>
      ) : null}
    </form>
  );
}
