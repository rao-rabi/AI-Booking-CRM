import { cn } from 'cn';
import Link from 'next/link';

import type { DayStaff } from '../data/day-schedule';

type Props = {
  staff: DayStaff[];
  selectedId: string;
  date: string;
  counts: Record<string, number>;
};

/** On phones the grid shows one clinician at a time; these switch between them. */
export function ClinicianTabs({ staff, selectedId, date, counts }: Props) {
  return (
    <nav aria-label="Clinicians" className="-mx-4 flex gap-2 overflow-x-auto px-4 md:hidden">
      {staff.map((member) => (
        <Link
          key={member.id}
          href={`/schedule?${new URLSearchParams({ date, staff: member.id })}`}
          aria-current={member.id === selectedId ? 'true' : undefined}
          className={cn(
            'flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-sm font-medium',
            member.id === selectedId
              ? 'border-primary bg-accent text-accent-foreground'
              : 'bg-card',
          )}
        >
          <span
            aria-hidden="true"
            className="size-2 rounded-full"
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
