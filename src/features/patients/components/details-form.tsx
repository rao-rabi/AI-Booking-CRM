'use client';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

import { saveDetailsAction } from '../api/patient-actions';
import type { PatientDetails } from '../data/patient-repo';
import { formatNhsNumber } from '../data/nhs-number';
import { onFormSubmit, useSave } from '@/shared/hooks/use-save';
import { FormStatus } from '@/shared/components/form-status';
import { PATIENT_TYPE_LABELS } from './patient-type-badge';
import { SELECT_CLASS } from '@/shared/components/select-class';
import { RECALL_CHOICES, recallLabel } from '../data/recall-choices';

export function DetailsForm({ patient }: { patient: PatientDetails }) {
  const { pending, error, saved, save } = useSave();
  const submit = (form: FormData) =>
    save(() => saveDetailsAction({ patientId: patient.id, ...Object.fromEntries(form) }));

  return (
    <form onSubmit={onFormSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="patientType">Patient type</Label>
        <select
          id="patientType"
          name="patientType"
          defaultValue={patient.patientType}
          className={SELECT_CLASS}
        >
          {Object.entries(PATIENT_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="dateOfBirth">Date of birth</Label>
        <Input
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          defaultValue={patient.dateOfBirth ?? ''}
          className="h-10"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nhsNumber">NHS number (optional)</Label>
        <Input
          id="nhsNumber"
          name="nhsNumber"
          inputMode="numeric"
          placeholder="943 476 5919"
          defaultValue={patient.nhsNumber ? formatNhsNumber(patient.nhsNumber) : ''}
          className="h-10"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="recallMonths">Recall interval</Label>
        <select
          id="recallMonths"
          name="recallMonths"
          defaultValue={patient.recallMonths ?? ''}
          aria-describedby="recallHint"
          className={SELECT_CLASS}
        >
          <option value="">{recallLabel(null)}</option>
          {RECALL_CHOICES.map((months) => (
            <option key={months} value={months}>
              {recallLabel(months)}
            </option>
          ))}
        </select>
        <p id="recallHint" className="text-xs text-muted-foreground">
          Set by the clinician from the patient’s risk.
        </p>
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <Button type="submit" disabled={pending} className="h-10">
          Save details
        </Button>
        <FormStatus error={error} saved={saved} />
      </div>
    </form>
  );
}
