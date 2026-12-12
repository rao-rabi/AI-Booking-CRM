import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/shared/components/ui/button';
import { addDays } from '@/shared/lib/time/zoned';

type Props = { date: string; today: string; staffParam?: string; onNew: () => void };

const longDate = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));

export function DayToolbar({ date, today, staffParam, onNew }: Props) {
  const href = (target: string) => {
    const params = new URLSearchParams({ date: target });
    if (staffParam) params.set('staff', staffParam);
    return `/schedule?${params}`;
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-1">
        <Button asChild variant="outline" size="icon" aria-label="Previous day">
          <Link href={href(addDays(date, -1))}>
            <ChevronLeft />
          </Link>
        </Button>
        <Button asChild variant="outline" size="icon" aria-label="Next day">
          <Link href={href(addDays(date, 1))}>
            <ChevronRight />
          </Link>
        </Button>
        {date === today ? null : (
          <Button asChild variant="outline" className="ml-1">
            <Link href={href(today)}>Today</Link>
          </Button>
        )}
      </div>
      <h2 className="order-first w-full text-lg font-semibold tracking-tight sm:order-none sm:w-auto">
        {longDate(date)}
        {date === today ? (
          <span className="ml-2 align-middle text-sm font-medium text-primary">Today</span>
        ) : null}
      </h2>
      <Button onClick={onNew} className="ml-auto">
        <Plus aria-hidden="true" /> New appointment
      </Button>
    </div>
  );
}
