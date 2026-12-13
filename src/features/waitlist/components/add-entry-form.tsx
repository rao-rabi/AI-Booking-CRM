'use client';

import { useRouter } from 'next/navigation';

import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { useSave } from '@/shared/hooks/use-save';

import { addToWaitlistAction } from '../api/waitlist-actions';
import type { Option } from '../data/choices-repo';
import { PART_OF_DAY_LABELS } from './slot-label';

type Props = { patient: Option; treatments: Option[]; clinicians: Option[] };

const SELECT =
  'h-10 w-full rounded-md border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** Puts one patient on the list for the treatment they want. */
export function AddEntryForm({ patient, treatments, clinicians }: Props) {
  const router = useRouter();
  const { pending, error, save } = useSave();
  const submit = (form: FormData) =>
    save(
      () => addToWaitlistAction({ customerId: patient.id, ...Object.fromEntries(form) }),
      () => router.replace('/waiting-list'),
    );
  return (
    <form
      action={submit}
      className="grid animate-rise gap-4 rounded-2xl border-2 border-primary/30 bg-card p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4"
    >
      <h2 className="font-semibold sm:col-span-2 lg:col-span-4">
        Add {patient.name} to the waiting list
      </h2>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="serviceId">Treatment</Label>
        <select id="serviceId" name="serviceId" required className={SELECT}>
          {treatments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="staffId">Clinician</Label>
        <select id="staffId" name="staffId" className={SELECT}>
          <option value="">Any clinician</option>
          {clinicians.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="partOfDay">Best time</Label>
        <select id="partOfDay" name="partOfDay" className={SELECT}>
          {Object.entries(PART_OF_DAY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="note">Note (optional)</Label>
        <Input
          id="note"
          name="note"
          maxLength={200}
          placeholder="Can come at short notice"
          className="h-10"
        />
      </div>
      <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-4">
        <Button type="submit" className="h-10" disabled={pending}>
          Add to waiting list
        </Button>
        <FormStatus error={error} saved={false} />
      </div>
    </form>
  );
}
