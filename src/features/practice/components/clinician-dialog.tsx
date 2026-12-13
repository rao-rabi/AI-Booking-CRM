'use client';

import type { ReactNode } from 'react';

import { Label } from '@/shared/components/ui/label';
import { WeeklyHoursFields } from '@/shared/components/weekly-hours-fields';

import { saveClinicianAction } from '../api/practice-actions';
import type { Clinician } from '../data/practice-repo';
import { EditDialog } from './edit-dialog';
import { Field } from '@/shared/components/field';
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
      <WeeklyHoursFields
        legend="Working hours"
        hours={clinician?.workingHours}
        labels={{ start: 'starts', end: 'finishes' }}
      />
    </EditDialog>
  );
}
