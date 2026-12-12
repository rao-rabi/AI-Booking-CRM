import { cn } from 'cn';
import Link from 'next/link';

import type { ScheduleMode } from '../api/get-schedule-view';
import type { DayStaff } from '../data/day-schedule';
import { scheduleHref } from './schedule-href';

type Props = {
  mode: ScheduleMode;
  focus: string;
  staff: DayStaff[];
  selected?: string;
  counts: Record<string, number>;
};

const chip = (active: boolean) =>
  cn(
    'flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
    active ? 'border-primary bg-accent text-accent-foreground' : 'bg-card hover:bg-muted',
  );

/** Filter by clinician; in day view on phones it picks which column is shown. */
export function ClinicianFilter({ mode, focus, staff, selected, counts }: Props) {
  return (
    <nav
      aria-label="Clinicians"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0"
    >
      <Link
        href={scheduleHref({ view: mode, date: focus })}
        aria-current={!selected ? 'true' : undefined}
        className={cn(chip(!selected), mode === 'day' && 'hidden md:flex')}
      >
        All clinicians
      </Link>
      {staff.map((member) => (
        <Link
          key={member.id}
          href={scheduleHref({ view: mode, date: focus, staff: member.id })}
          aria-current={selected === member.id ? 'true' : undefined}
          className={chip(selected === member.id)}
        >
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full"
            style={{ backgroundColor: member.colour }}
          />
          {member.name}
          <span className="text-xs text-muted-foreground tabular-nums">
            {counts[member.id] ?? 0}
          </span>
        </Link>
      ))}
    </nav>
  );
}
