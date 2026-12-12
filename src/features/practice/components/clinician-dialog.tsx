'use client';

import type { ReactNode } from 'react';

import { Label } from '@/shared/components/ui/label';

import { saveClinicianAction } from '../api/practice-actions';
import type { Clinician } from '../data/practice-repo';
import { WEEKDAY_NAMES, WEEKDAYS } from '../data/weekly-hours';
import { EditDialog } from './edit-dialog';
import { Field } from './field';
import { ROLE_LABELS } from './role-labels';

const SELECT =
  'h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

/** Add a clinician, or edit one: name, role, GDC number and weekly hours. */
export function ClinicianDialog({
  clinician,
  trigger,
}: {
  clinician?: Clinician;
  trigger: ReactNode;
}) {
  return (
    <EditDialog
      title={clinician ? `Edit ${clinician.name}` : 'Add a clinician'}
      description="Hours are when they see patients, inside the practice’s opening hours. Leave a day blank for a day off."
      trigger={trigger}
      submitLabel={clinician ? 'Save changes' : 'Add clinician'}
      action={saveClinicianAction}
    >
      <input type="hidden" name="id" value={clinician?.id ?? ''} />
      <Field
        label="Name"
        name="name"
        required
        maxLength={80}
        defaultValue={clinician?.name}
        placeholder="Dr Smith"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="role">Role</Label>
          <select
            id="role"
            name="role"
            defaultValue={clinician?.role ?? 'dentist'}
            className={SELECT}
          >
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <Field
          label="GDC number"
          name="gdcNumber"
          inputMode="numeric"
          defaultValue={clinician?.gdcNumber ?? ''}
          placeholder="123456"
        />
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Working hours</legend>
        {WEEKDAYS.map((day) => {
          const shift = clinician?.workingHours[day]?.[0];
          return (
            <div key={day} className="grid grid-cols-[6rem_1fr_1fr] items-center gap-2">
              <span className="text-sm">{WEEKDAY_NAMES[day]}</span>
              <input
                type="time"
                name={`${day}Opens`}
                aria-label={`${WEEKDAY_NAMES[day]} starts`}
                defaultValue={shift?.opens ?? ''}
                className={SELECT}
              />
              <input
                type="time"
                name={`${day}Closes`}
                aria-label={`${WEEKDAY_NAMES[day]} finishes`}
                defaultValue={shift?.closes ?? ''}
                className={SELECT}
              />
            </div>
          );
        })}
      </fieldset>
    </EditDialog>
  );
}
