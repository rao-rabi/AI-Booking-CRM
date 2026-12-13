'use client';

import { Archive, ArchiveRestore } from 'lucide-react';
import { useState } from 'react';

import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { useSave } from '@/shared/hooks/use-save';

import { archivePatientAction, restorePatientAction } from '../api/archive-actions';

type Props = { patientId: string; name: string; archived: boolean; keepUntil: string | null };

/** Archive a patient who has left, or bring them back. Nothing is ever deleted. */
export function ArchivePanel({ patientId, name, archived, keepUntil }: Props) {
  const { pending, error, save } = useSave();
  const [confirming, setConfirming] = useState(false);
  const keep = keepUntil
    ? `The record is kept until at least ${keepUntil}, as the NHS Records Code requires.`
    : 'The record is kept for at least 11 years after their last treatment.';

  if (archived) {
    return (
      <div className="flex flex-col gap-3 text-sm">
        <p className="text-muted-foreground">{keep}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            className="h-10"
            disabled={pending}
            onClick={() => save(() => restorePatientAction({ patientId }))}
          >
            <ArchiveRestore /> Restore patient
          </Button>
          <FormStatus error={error} saved={false} />
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="text-muted-foreground">
        When a patient leaves, archive them: they drop out of lists, search and recalls. {keep}
      </p>
      {confirming ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-warning-soft p-3">
          <span className="flex-1 font-medium">Archive {name}?</span>
          <Button
            variant="destructive"
            className="h-10"
            disabled={pending}
            onClick={() =>
              save(
                () => archivePatientAction({ patientId }),
                () => setConfirming(false),
              )
            }
          >
            Archive
          </Button>
          <Button variant="ghost" className="h-10" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button variant="outline" className="h-10 self-start" onClick={() => setConfirming(true)}>
          <Archive /> Archive patient
        </Button>
      )}
      <FormStatus error={error} saved={false} />
    </div>
  );
}
