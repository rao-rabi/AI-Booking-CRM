'use client';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

import { saveDetailsAction } from '../api/patient-actions';
import type { PatientDetails } from '../data/patient-repo';
import { formatNhsNumber } from '../data/nhs-number';
import { useSave } from '../hooks/use-save';
import { FormStatus } from './form-status';
import { PATIENT_TYPE_LABELS } from './patient-type-badge';

const SELECT =
  'h-10 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export function DetailsForm({ patient }: { patient: PatientDetails }) {
  const { pending, error, saved, save } = useSave();
  const submit = (form: FormData) =>
    save(() => saveDetailsAction({ patientId: patient.id, ...Object.fromEntries(form) }));

  return (
    <form action={submit} className="grid gap-4 sm:grid-cols-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="patientType">Patient type</Label>
        <select
          id="patientType"
          name="patientType"
          defaultValue={patient.patientType}
          className={SELECT}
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
      <div className="flex items-center gap-3 sm:col-span-3">
        <Button type="submit" disabled={pending} className="h-10">
          Save details
        </Button>
        <FormStatus error={error} saved={saved} />
      </div>
    </form>
  );
}
