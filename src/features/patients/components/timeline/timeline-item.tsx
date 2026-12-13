import { cn } from 'cn';

import { TONES } from '../tones';
import type { EventKind, TimelineEvent } from './timeline-types';

const DELAYS = ['', '[animation-delay:40ms]', '[animation-delay:80ms]', '[animation-delay:120ms]'];

type Props = { event: TimelineEvent; kind: EventKind; gap: string | null; index: number };

/** One event on the line: a tinted node, then a card with what happened and when. */
export function TimelineItem({ event, kind, gap, index }: Props) {
  const Icon = kind.icon;
  return (
    <li className={cn('group/item animate-rise', DELAYS[Math.min(index, DELAYS.length - 1)])}>
      {gap ? <p className="py-1.5 pl-14 text-xs text-muted-foreground italic">{gap}</p> : null}
      <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4">
        <span
          className={cn(
            'relative z-10 grid size-10 place-items-center rounded-full ring-4 ring-card transition-transform duration-200 group-hover/item:scale-110',
            TONES[kind.tone],
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div
          className={cn(
            'relative rounded-xl border bg-card px-4 py-3 transition-transform duration-200 ease-out group-hover/item:translate-x-1',
            'after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:opacity-0 after:shadow-md after:transition-opacity group-hover/item:after:opacity-100',
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 font-medium">
                {event.title}
                {event.times && event.times > 1 ? (
                  <span
                    className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground tabular-nums"
                    aria-label={`${event.times} times`}
                  >
                    ×{event.times}
                  </span>
                ) : null}
              </p>
              <p className="text-xs text-muted-foreground tabular-nums">{event.meta}</p>
            </div>
            <span
              className={cn(
                'shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
                TONES[kind.tone],
              )}
            >
              {kind.label}
            </span>
          </div>
          {event.detail ? (
            <p className="mt-2 line-clamp-3 text-sm whitespace-pre-line text-muted-foreground">
              {event.detail}
            </p>
          ) : null}
        </div>
      </div>
    </li>
  );
}
