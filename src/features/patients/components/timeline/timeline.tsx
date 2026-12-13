'use client';

import { useMemo, useState } from 'react';

import { cn } from 'cn';

import { groupTimeline } from './group-timeline';
import { KIND_SETS } from './kind-sets';
import { UPCOMING } from './time-groups';
import { TimelineItem } from './timeline-item';
import { TimelineSummary } from './timeline-summary';
import type { TimelineEvent } from './timeline-types';

type Props = {
  kindSet: keyof typeof KIND_SETS;
  title: string;
  highlights: string[];
  events: TimelineEvent[];
  empty: string;
};

/** A vertical story of events, grouped and spaced by time, filterable by kind. */
export function Timeline({ kindSet, title, highlights, events, empty }: Props) {
  const kinds = KIND_SETS[kindSet];
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const counts = useMemo(() => {
    const tally: Record<string, number> = {};
    for (const event of events) tally[event.kind] = (tally[event.kind] ?? 0) + 1;
    return tally;
  }, [events]);
  const groups = useMemo(
    () => groupTimeline(events.filter((event) => !hidden.has(event.kind))),
    [events, hidden],
  );
  const toggle = (kind: string) =>
    setHidden((current) => {
      const next = new Set(current);
      if (!next.delete(kind)) next.add(kind);
      return next;
    });

  return (
    <section className="flex flex-col gap-6 xl:grid xl:grid-cols-[17rem_minmax(0,1fr)] xl:items-start xl:gap-8">
      <TimelineSummary
        title={title}
        highlights={highlights}
        kinds={kinds}
        counts={counts}
        hidden={hidden}
        onToggle={toggle}
      />
      {groups.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          {events.length === 0 ? empty : 'Everything is hidden. Choose a kind above to show it.'}
        </p>
      ) : (
        <ol className="flex flex-col gap-6" aria-label={title}>
          {groups.map((group) => {
            const upcoming = group.key === UPCOMING.key;
            return (
              <li key={group.key} className="flex flex-col gap-3">
                <h4 className="pl-14 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {group.label}
                </h4>
                <ol
                  className={cn(
                    // The line runs behind the nodes; dashed while it is still the future.
                    'relative flex flex-col gap-3 before:absolute before:inset-y-0 before:left-5 before:border-l-2',
                    upcoming
                      ? 'before:border-dashed before:border-primary/40'
                      : 'before:border-border',
                  )}
                >
                  {group.items.map(({ event, gap }, index) => (
                    <TimelineItem
                      key={event.id}
                      event={event}
                      kind={kinds[event.kind] ?? kinds[Object.keys(kinds)[0]!]!}
                      gap={gap}
                      index={index}
                    />
                  ))}
                </ol>
                {upcoming ? (
                  <p className="flex items-center gap-3 pt-3 text-xs font-semibold text-primary">
                    <span
                      className="ml-3.5 size-3 rounded-full bg-primary ring-4 ring-accent"
                      aria-hidden="true"
                    />
                    <span className="ml-1.5">Today</span>
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
