import { CalendarX2 } from 'lucide-react';

import type { GapMatch } from '../use-cases/match-gaps';
import { FillButton } from './fill-button';
import { slotLabel } from './slot-label';

const SHOWN = 3;

/** A freed slot and the patients who fit it, longest waiting first. */
export function GapCard({ match, timeZone }: { match: GapMatch; timeZone: string }) {
  const { gap, candidates } = match;
  return (
    <li className="flex animate-rise flex-col gap-3 rounded-2xl border bg-card p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-warning-soft text-warning">
          <CalendarX2 className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-semibold">{slotLabel(gap.startsAt, gap.endsAt, timeZone)}</p>
          <p className="text-sm text-muted-foreground">{gap.staffName} · freed by a cancellation</p>
        </div>
      </div>
      {candidates.length === 0 ? (
        <p className="rounded-xl bg-muted px-3 py-2 text-sm text-muted-foreground">
          Nobody on the list fits this slot yet.
        </p>
      ) : (
        <ul className="flex flex-col divide-y rounded-xl border">
          {candidates.slice(0, SHOWN).map((entry) => (
            <li key={entry.id} className="flex items-center gap-3 px-3 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{entry.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {entry.serviceName}
                </span>
              </span>
              <FillButton entryId={entry.id} gapBookingId={gap.bookingId} name={entry.name} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
