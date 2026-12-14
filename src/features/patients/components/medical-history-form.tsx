'use client';

import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';

import { saveMedicalHistoryAction } from '../api/patient-actions';
import type { MedicalProfile } from '../data/medical-repo';
import { onFormSubmit, useSave } from '@/shared/hooks/use-save';
import { FormStatus } from '@/shared/components/form-status';

const FIELDS = [
  {
    name: 'conditions',
    label: 'Medical conditions',
    hint: 'For example: diabetes, heart condition, pregnancy',
  },
  {
    name: 'medications',
    label: 'Current medications',
    hint: 'Name and dose, for example: warfarin 5 mg',
  },
  { name: 'notes', label: 'Other notes', hint: 'Anything the clinician should know' },
] as const;

export function MedicalHistoryForm({
  patientId,
  profile,
}: {
  patientId: string;
  profile: MedicalProfile;
}) {
  const { pending, error, saved, save } = useSave();
  const submit = (form: FormData) =>
    save(() => saveMedicalHistoryAction({ patientId, ...Object.fromEntries(form) }));

  return (
    <form onSubmit={onFormSubmit(submit)} className="flex flex-col gap-4">
      {FIELDS.map((field) => (
        <div key={field.name} className="flex flex-col gap-1.5">
          <Label htmlFor={field.name}>{field.label}</Label>
          <Textarea
            id={field.name}
            name={field.name}
            maxLength={2000}
            defaultValue={profile[field.name]}
            placeholder={field.hint}
          />
        </div>
      ))}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending} className="h-10">
          Save medical history
        </Button>
        <FormStatus error={error} saved={saved} />
      </div>
    </form>
  );
}
