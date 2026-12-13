'use client';

import type { ReactNode } from 'react';

import { saveServiceAction } from '../api/practice-actions';
import { poundsField } from '../data/money';
import type { Service } from '../data/practice-repo';
import { EditDialog } from './edit-dialog';
import { Field } from '@/shared/components/field';

/** Add a treatment, or edit one: length, clean-up time after it, and private price. */
export function ServiceDialog({ service, trigger }: { service?: Service; trigger: ReactNode }) {
  return (
    <EditDialog
      title={service ? `Edit ${service.name}` : 'Add a treatment'}
      description="Clean-up time keeps the surgery free after each appointment."
      trigger={trigger}
      submitLabel={service ? 'Save changes' : 'Add treatment'}
      action={saveServiceAction}
    >
      <input type="hidden" name="id" value={service?.id ?? ''} />
      <Field
        label="Treatment"
        name="name"
        required
        maxLength={80}
        defaultValue={service?.name}
        placeholder="Check-up"
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field
          label="Length (minutes)"
          name="durationMin"
          type="number"
          min={5}
          max={480}
          step={5}
          required
          defaultValue={service?.durationMin ?? 30}
        />
        <Field
          label="Clean-up (minutes)"
          name="bufferMin"
          type="number"
          min={0}
          max={60}
          step={5}
          required
          defaultValue={service?.bufferMin ?? 0}
        />
        <Field
          label="Private price (£)"
          name="price"
          inputMode="decimal"
          required
          defaultValue={service ? poundsField(service.pricePence) : ''}
          placeholder="45.00"
        />
      </div>
    </EditDialog>
  );
}
