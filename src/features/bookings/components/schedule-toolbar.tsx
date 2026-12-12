import { cn } from 'cn';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/shared/components/ui/button';
import { addDays } from '@/shared/lib/time/zoned';

import type { ScheduleMode } from '../api/get-schedule-view';
import { scheduleHref } from './schedule-href';

type Props = {
  mode: ScheduleMode;
  focus: string;
  dates: string[];
  today: string;
  staff?: string;
  onNew: () => void;
};

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  );

function title(mode: ScheduleMode, focus: string, dates: string[]) {
  if (mode === 'day')
    return format(focus, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const first = dates[0] ?? focus;
  const last = dates.at(-1) ?? focus;
  return `${format(first, { day: 'numeric', month: 'short' })} – ${format(last, { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

export function ScheduleToolbar({ mode, focus, dates, today, staff, onNew }: Props) {
  const step = mode === 'week' ? 7 : 1;
  const href = (date: string, view = mode) => scheduleHref({ view, date, staff });
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div role="tablist" aria-label="Schedule view" className="flex rounded-lg border bg-card p-1">
        {(['week', 'day'] as const).map((view) => (
          <Link
            key={view}
            role="tab"
            aria-selected={mode === view}
            href={href(focus, view)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium capitalize outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
              mode === view
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {view}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-1">
        <Button asChild variant="outline" size="icon" aria-label={`Previous ${mode}`}>
          <Link href={href(addDays(focus, -step))}>
            <ChevronLeft />
          </Link>
        </Button>
        <Button asChild variant="outline" size="icon" aria-label={`Next ${mode}`}>
          <Link href={href(addDays(focus, step))}>
            <ChevronRight />
          </Link>
        </Button>
        <Button asChild variant="outline" className={cn('ml-1', focus === today && 'hidden')}>
          <Link href={href(today)}>Today</Link>
        </Button>
      </div>
      <h2 className="order-first w-full text-lg font-semibold tracking-tight md:order-none md:w-auto">
        {title(mode, focus, dates)}
      </h2>
      <Button onClick={onNew} className="ml-auto">
        <Plus aria-hidden="true" /> New appointment
      </Button>
    </div>
  );
}
