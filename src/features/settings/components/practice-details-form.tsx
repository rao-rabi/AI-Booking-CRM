'use client';

import { Field } from '@/shared/components/field';
import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { onFormSubmit, useSave } from '@/shared/hooks/use-save';
import { formatUkPhone } from '@/shared/lib/validation/uk-phone';

import { savePracticeDetailsAction } from '../api/practice-settings-actions';
import type { PracticeSettings } from '../data/practice-details-repo';
import { BookingFields } from './booking-fields';

type Props = { practice: PracticeSettings; bookingUrl: string | null; canEdit: boolean };

/** Name, address and contact details, plus the public booking page. */
export function PracticeDetailsForm({ practice, bookingUrl, canEdit }: Props) {
  const { pending, error, saved, save } = useSave();
  const submit = (form: FormData) =>
    save(() => savePracticeDetailsAction(Object.fromEntries(form)));
  const value = (v: string | null) => v ?? '';

  return (
    <form onSubmit={onFormSubmit(submit)} className="flex flex-col gap-6">
      <fieldset disabled={!canEdit} className="grid gap-4 sm:grid-cols-2">
        <legend className="sr-only">Practice details</legend>
        <Field
          label="Practice name"
          name="name"
          required
          maxLength={80}
          defaultValue={practice.name}
          className="sm:col-span-2"
        />
        <Field
          label="Address"
          name="addressLine1"
          maxLength={100}
          autoComplete="address-line1"
          defaultValue={value(practice.addressLine1)}
          className="sm:col-span-2"
        />
        <Field
          label="Address line 2 (optional)"
          name="addressLine2"
          maxLength={100}
          autoComplete="address-line2"
          defaultValue={value(practice.addressLine2)}
          className="sm:col-span-2"
        />
        <Field
          label="Town or city"
          name="town"
          maxLength={60}
          autoComplete="address-level2"
          defaultValue={value(practice.town)}
        />
        <Field
          label="Postcode"
          name="postcode"
          maxLength={10}
          autoComplete="postal-code"
          defaultValue={value(practice.postcode)}
        />
        <Field
          label="Phone"
          name="phone"
          type="tel"
          maxLength={20}
          autoComplete="tel"
          defaultValue={practice.phone ? formatUkPhone(practice.phone) : ''}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          maxLength={120}
          autoComplete="email"
          defaultValue={value(practice.email)}
        />
        <Field
          label="Website (optional)"
          name="website"
          maxLength={200}
          inputMode="url"
          defaultValue={value(practice.website)}
          className="sm:col-span-2"
        />
      </fieldset>
      <BookingFields
        slug={practice.slug}
        enabled={practice.bookingEnabled}
        url={bookingUrl}
        disabled={!canEdit}
      />
      {canEdit ? (
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending} className="h-10">
            Save practice details
          </Button>
          <FormStatus error={error} saved={saved} />
        </div>
      ) : null}
    </form>
  );
}
