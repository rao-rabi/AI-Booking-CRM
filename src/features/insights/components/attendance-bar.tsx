import { CalendarClock, CircleCheck, CircleX, UserX } from 'lucide-react';

import type { Dashboard } from '../use-cases/build-dashboard';

const SEGMENTS = [
  { key: 'attended', label: 'Attended', bar: 'bg-success', icon: CircleCheck, ink: 'text-success' },
  { key: 'missed', label: 'FTA', bar: 'bg-destructive', icon: UserX, ink: 'text-destructive' },
  {
    key: 'cancelled',
    label: 'Cancelled',
    bar: 'bg-muted-foreground/40',
    icon: CircleX,
    ink: 'text-muted-foreground',
  },
  {
    key: 'upcoming',
    label: 'Still to come',
    bar: 'bg-primary',
    icon: CalendarClock,
    ink: 'text-primary',
  },
] as const;

/** How the period's appointments ended, as one bar split by outcome with a labelled key. */
export function AttendanceBar({ attendance }: { attendance: Dashboard['attendance'] }) {
  const total = SEGMENTS.reduce((sum, s) => sum + attendance[s.key], 0);
  const share = (count: number) => (total === 0 ? 0 : Math.round((count / total) * 100));
  return (
    <div className="flex flex-col gap-4">
      {total === 0 ? (
        <div className="h-3 rounded-full bg-muted" />
      ) : (
        <div
          className="flex h-3 origin-left gap-0.5 overflow-hidden rounded-full motion-safe:animate-grow"
          aria-hidden="true"
        >
          {SEGMENTS.filter((s) => attendance[s.key] > 0).map((s) => (
            <div
              key={s.key}
              className={s.bar}
              style={{ flexGrow: attendance[s.key] }}
              title={`${s.label}: ${attendance[s.key]}`}
            />
          ))}
        </div>
      )}
      <ul className="flex flex-col gap-3">
        {SEGMENTS.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-sm">
            <s.icon className={`size-4 shrink-0 ${s.ink}`} aria-hidden="true" />
            <span className="text-muted-foreground">{s.label}</span>
            <span className="ml-auto font-semibold tabular-nums">
              {attendance[s.key]}
              <span className="ml-1 font-normal text-muted-foreground">
                ({share(attendance[s.key])}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
