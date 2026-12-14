'use client';

import { useRef } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { ukDate } from '@/shared/lib/time/format';

import { addTreatmentAction } from '../api/patient-actions';
import type { Clinician, Treatment } from '../data/chart-repo';
import { useSave } from '@/shared/hooks/use-save';
import { FormStatus } from '@/shared/components/form-status';
import { SELECT_CLASS } from '@/shared/components/select-class';

type Props = { patientId: string; treatments: Treatment[]; clinicians: Clinician[]; today: string };

/** What was done and by whom, newest first. Notes are added, never edited. */
export function TreatmentNotes({ patientId, treatments, clinicians, today }: Props) {
  const { pending, error, saved, save } = useSave();
  const form = useRef<HTMLFormElement>(null);
  const name = (id: string | null) => clinicians.find((c) => c.id === id)?.name;
  const submit = (data: FormData) =>
    save(
      () => addTreatmentAction({ patientId, ...Object.fromEntries(data) }),
      () => form.current?.reset(),
    );

  return (
    <div className="flex flex-col gap-4">
      <form ref={form} action={submit} className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="treatedOn">Date</Label>
          <Input
            id="treatedOn"
            name="treatedOn"
            type="date"
            max={today}
            defaultValue={today}
            className="h-10"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="staffId">Clinician</Label>
          <select
            id="staffId"
            name="staffId"
            defaultValue={clinicians[0]?.id ?? ''}
            className={SELECT_CLASS}
          >
            {clinicians.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="description">Treatment given</Label>
          <Textarea
            id="description"
            name="description"
            required
            maxLength={2000}
            placeholder="UR6 MO composite filling, local anaesthetic"
          />
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <Button type="submit" disabled={pending} className="h-10">
            Add treatment note
          </Button>
          <FormStatus error={error} saved={saved} />
        </div>
      </form>
      {treatments.length === 0 ? (
        <p className="text-sm text-muted-foreground">No treatment recorded yet.</p>
      ) : (
        <ol className="flex flex-col gap-3 border-l pl-4">
          {treatments.map((t) => (
            <li key={t.id} className="flex flex-col gap-0.5">
              <span className="text-sm text-muted-foreground">
                {ukDate(t.treatedOn)}
                {name(t.staffId) ? ` · ${name(t.staffId)}` : ''}
              </span>
              <span className="text-sm whitespace-pre-line">{t.description}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
