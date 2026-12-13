import { cn } from 'cn';

import { DOTS } from '../tones';
import type { EventKind } from './timeline-types';

type Props = {
  title: string;
  highlights: string[];
  kinds: Record<string, EventKind>;
  counts: Record<string, number>;
  hidden: Set<string>;
  onToggle: (kind: string) => void;
};

/** What the timeline holds at a glance; each count also shows or hides its kind of event. */
export function TimelineSummary({ title, highlights, kinds, counts, hidden, onToggle }: Props) {
  const present = Object.keys(kinds).filter((kind) => (counts[kind] ?? 0) > 0);
  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5 xl:sticky xl:top-20">
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">{title}</h3>
        <ul className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {highlights.map((text) => (
            <li key={text} className="rounded-full bg-muted px-2.5 py-1">
              {text}
            </li>
          ))}
        </ul>
      </div>
      {present.length > 1 ? (
        <div role="group" aria-label="Show or hide" className="flex flex-wrap gap-2">
          {present.map((kind) => {
            const shown = !hidden.has(kind);
            return (
              <button
                key={kind}
                type="button"
                aria-pressed={shown}
                onClick={() => onToggle(kind)}
                className={cn(
                  'flex h-9 items-center gap-2 rounded-full border px-3 text-sm transition-[opacity,transform] outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring',
                  !shown && 'opacity-50',
                )}
              >
                <span
                  className={cn('size-2 rounded-full', DOTS[kinds[kind]!.tone])}
                  aria-hidden="true"
                />
                <span className={cn(!shown && 'line-through')}>{kinds[kind]!.label}</span>
                <span className="font-medium tabular-nums">{counts[kind]}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
