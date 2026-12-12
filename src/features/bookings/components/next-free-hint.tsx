'use client';

import { CalendarSearch, Loader2 } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';
import { ukDate } from '@/shared/lib/time/format';

import { useNextFree } from '../hooks/use-next-free';

type Props = {
  staffId: string;
  serviceId: string;
  fromDate: string;
  onUse: (slot: { date: string; time: string }) => void;
};

/** Shown when the chosen day is full, so it is never a dead end. */
export function NextFreeHint({ staffId, serviceId, fromDate, onUse }: Props) {
  const lookup = useNextFree({ staffId, serviceId, fromDate });
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed bg-background p-4 text-sm sm:flex-row sm:items-center">
      <CalendarSearch className="size-5 shrink-0 text-primary" aria-hidden="true" />
      <p className="flex-1" aria-live="polite">
        {lookup.status === 'loading' ? (
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Finding the next free
            time…
          </span>
        ) : lookup.status === 'ready' && lookup.next ? (
          <>
            No free times left on this day. Next free:{' '}
            <strong>
              {ukDate(lookup.next.date)} at {lookup.next.time}
            </strong>
          </>
        ) : lookup.status === 'ready' ? (
          'No free times in the next four weeks for this clinician.'
        ) : (
          'No free times left on this day. Try another day or clinician.'
        )}
      </p>
      {lookup.status === 'ready' && lookup.next ? (
        <Button type="button" size="sm" onClick={() => lookup.next && onUse(lookup.next)}>
          Use this time
        </Button>
      ) : null}
    </div>
  );
}
