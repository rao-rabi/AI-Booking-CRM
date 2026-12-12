import Link from 'next/link';

import { cn } from 'cn';

import { formatDate, ukDate } from '@/shared/lib/time/format';
import { monthGrid, WEEKDAY_INITIALS } from '@/shared/lib/time/month-grid';

type Props = { today: string; bookedDays: Record<string, number> };

const describe = (date: string, count: number) =>
  `${ukDate(date)}: ${count === 0 ? 'no appointments' : `${count} appointment${count === 1 ? '' : 's'}`}`;

/** This month at a glance: a dot marks days with appointments, and each day opens the schedule. */
export function MiniCalendar({ today, bookedDays }: Props) {
  const month = today.slice(0, 7);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold">
        {formatDate(`${month}-15`, { month: 'long', year: 'numeric' })}
      </p>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_INITIALS.map((day) => (
          <span key={day} aria-hidden="true" className="text-xs font-medium text-muted-foreground">
            {day}
          </span>
        ))}
        {monthGrid(month).map((date) => {
          const count = bookedDays[date] ?? 0;
          const outside = date.slice(0, 7) !== month;
          return (
            <Link
              key={date}
              href={`/schedule?view=day&date=${date}`}
              aria-label={describe(date, count)}
              aria-current={date === today ? 'date' : undefined}
              className={cn(
                'relative grid h-10 place-items-center rounded-md text-sm tabular-nums outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
                outside && 'text-muted-foreground/60',
                date === today &&
                  'bg-primary font-bold text-primary-foreground hover:bg-primary/90',
              )}
            >
              {Number(date.slice(8))}
              {count > 0 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute bottom-1 size-1 rounded-full',
                    date === today ? 'bg-primary-foreground' : 'bg-primary',
                  )}
                />
              ) : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
