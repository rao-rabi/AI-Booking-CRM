'use client';

import { CalendarCheck } from 'lucide-react';
import { useState } from 'react';

import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { useSave } from '@/shared/hooks/use-save';

import { fillGapAction } from '../api/waitlist-actions';

type Props = { entryId: string; gapBookingId: string; name: string };

/** Books this patient into the freed slot. One key per button, so a double click books once. */
export function FillButton({ entryId, gapBookingId, name }: Props) {
  const { pending, error, save } = useSave();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  return (
    <span className="flex flex-col items-end gap-1">
      <Button
        size="sm"
        className="h-10"
        disabled={pending}
        aria-label={`Book ${name} into this slot`}
        onClick={() => save(() => fillGapAction({ entryId, gapBookingId, idempotencyKey }))}
      >
        <CalendarCheck /> Book
      </Button>
      <FormStatus error={error} saved={false} />
    </span>
  );
}
