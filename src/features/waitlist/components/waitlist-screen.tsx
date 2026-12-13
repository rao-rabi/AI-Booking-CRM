import { Molly } from '@/shared/components/molly/molly';

import type { WaitlistView } from '../api/get-waitlist';
import { AddEntryForm } from './add-entry-form';
import { EntryList } from './entry-list';
import { GapCard } from './gap-card';

type Props = WaitlistView & { timeZone: string };

/** Cancelled slots first, with who could take them; then everyone waiting. */
export function WaitlistScreen({ entries, matches, choices, patient, timeZone }: Props) {
  const fillable = matches.filter((match) => match.candidates.length > 0).length;
  return (
    <div className="flex flex-col gap-6">
      <section
        aria-label="Waiting list at a glance"
        className="flex animate-rise flex-col items-center gap-4 rounded-3xl bg-sidebar p-5 text-center text-white sm:flex-row sm:p-7 sm:text-left"
      >
        <Molly pose={fillable > 0 ? 'point' : 'sleep'} className="size-20 shrink-0 sm:size-24" />
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold tracking-tight">Fill cancelled slots</h2>
          <p className="text-sm text-sidebar-foreground">
            {matches.length} {matches.length === 1 ? 'slot' : 'slots'} freed in the next two weeks ·{' '}
            {entries.length} {entries.length === 1 ? 'patient' : 'patients'} waiting. When a slot
            fits someone, book them in one click.
          </p>
        </div>
      </section>
      {patient ? <AddEntryForm patient={patient} {...choices} /> : null}
      <section aria-labelledby="gaps" className="flex flex-col gap-3">
        <h2 id="gaps" className="text-lg font-semibold">
          Freed slots
        </h2>
        {matches.length === 0 ? (
          <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
            No cancellations in the next two weeks. When one happens, it appears here.
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {matches.map((match) => (
              <GapCard key={match.gap.bookingId} match={match} timeZone={timeZone} />
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="waiting" className="flex flex-col gap-3">
        <h2 id="waiting" className="text-lg font-semibold">
          Waiting for an earlier appointment
        </h2>
        {entries.length === 0 ? (
          <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
            Nobody is waiting. Add a patient from their record: open it and choose “Add to waiting
            list”.
          </p>
        ) : (
          <EntryList entries={entries} timeZone={timeZone} />
        )}
      </section>
    </div>
  );
}
