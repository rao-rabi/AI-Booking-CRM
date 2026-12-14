'use client';

import { Trash2 } from 'lucide-react';
import { useRef } from 'react';

import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

import { addAllergyAction, removeAllergyAction } from '../api/patient-actions';
import type { Allergy, Severity } from '../data/medical-repo';
import { useSave } from '@/shared/hooks/use-save';
import { FormStatus } from '@/shared/components/form-status';
import { SELECT_CLASS } from '@/shared/components/select-class';

const SEVERITY: Record<Severity, 'muted' | 'warning' | 'danger'> = {
  mild: 'muted',
  moderate: 'warning',
  severe: 'danger',
};

export function AllergiesCard({
  patientId,
  allergies,
  canEdit,
}: {
  patientId: string;
  allergies: Allergy[];
  canEdit: boolean;
}) {
  const { pending, error, saved, save } = useSave();
  const form = useRef<HTMLFormElement>(null);
  const add = (data: FormData) =>
    save(
      () => addAllergyAction({ patientId, ...Object.fromEntries(data) }),
      () => form.current?.reset(),
    );

  return (
    <div className="flex flex-col gap-4">
      {allergies.length === 0 ? (
        <p className="text-sm text-muted-foreground">No known allergies recorded.</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {allergies.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-3 py-2">
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{a.substance}</span>
                {a.reaction ? (
                  <span className="block text-sm text-muted-foreground">{a.reaction}</span>
                ) : null}
              </span>
              <Badge variant={SEVERITY[a.severity]} className="capitalize">
                {a.severity}
              </Badge>
              {canEdit ? (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${a.substance} allergy`}
                  disabled={pending}
                  onClick={() => save(() => removeAllergyAction({ patientId, allergyId: a.id }))}
                >
                  <Trash2 />
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {canEdit ? (
        <form
          ref={form}
          action={add}
          className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="substance">Allergic to</Label>
            <Input
              id="substance"
              name="substance"
              required
              maxLength={100}
              placeholder="Penicillin"
              className="h-10"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reaction">Reaction</Label>
            <Input
              id="reaction"
              name="reaction"
              maxLength={200}
              placeholder="Rash"
              className="h-10"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="severity">Severity</Label>
            <select id="severity" name="severity" defaultValue="moderate" className={SELECT_CLASS}>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
          </div>
          <Button type="submit" disabled={pending} className="h-10">
            Add allergy
          </Button>
        </form>
      ) : null}
      <FormStatus error={error} saved={saved} />
    </div>
  );
}
