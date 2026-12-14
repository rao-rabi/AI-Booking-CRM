'use client';

import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { onFormSubmit, useSave } from '@/shared/hooks/use-save';

import { saveNhsChargesAction } from '../api/practice-actions';
import { poundsField } from '../data/money';
import type { NhsCharges } from '../data/practice-repo';
import { Field } from '@/shared/components/field';

const BANDS = [
  { name: 'band1', label: 'Band 1' },
  { name: 'band2', label: 'Band 2' },
  { name: 'band3', label: 'Band 3' },
  { name: 'urgent', label: 'Urgent' },
] as const;

/** NHS patient charges change every April and differ by nation, so the practice sets them. */
export function NhsChargesForm({
  charges,
  canEdit,
}: {
  charges: NhsCharges | null;
  canEdit: boolean;
}) {
  const { pending, error, saved, save } = useSave();
  const submit = (form: FormData) => save(() => saveNhsChargesAction(Object.fromEntries(form)));
  return (
    <form onSubmit={onFormSubmit(submit)} className="flex flex-col gap-4">
      <fieldset disabled={!canEdit} className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {BANDS.map((band) => (
          <Field
            key={band.name}
            label={`${band.label} (£)`}
            name={band.name}
            inputMode="decimal"
            required
            defaultValue={charges ? poundsField(charges[band.name]) : ''}
          />
        ))}
      </fieldset>
      {canEdit ? (
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending} className="h-10">
            Save NHS charges
          </Button>
          <FormStatus error={error} saved={saved} />
        </div>
      ) : null}
    </form>
  );
}
