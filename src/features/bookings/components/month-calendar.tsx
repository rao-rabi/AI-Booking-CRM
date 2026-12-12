'use client';

import { cn } from 'cn';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { addDays, weekdayOf } from '@/shared/lib/time/zoned';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

type Props = {
  selected: string;
  today: string;
  onSelect: (date: string) => void;
  isDisabled?: (date: string) => boolean;
};

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${month}-15T12:00:00Z`),
  );

function shiftMonth(month: string, by: number): string {
  const [year = 2000, m = 1] = month.split('-').map(Number);
  const next = new Date(Date.UTC(year, m - 1 + by, 1));
  return next.toISOString().slice(0, 7);
}

/** Six Monday-first weeks covering the month, as UK calendars show them. */
function gridDays(month: string): string[] {
  const first = `${month}-01`;
  const start = addDays(first, -ORDER.indexOf(weekdayOf(first)));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function MonthCalendar({ selected, today, onSelect, isDisabled }: Props) {
  const [month, setMonth] = useState(selected.slice(0, 7));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous month"
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          <ChevronLeft />
        </Button>
        <p className="text-sm font-semibold" aria-live="polite">
          {monthLabel(month)}
        </p>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next month"
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          <ChevronRight />
        </Button>
      </div>
      <div
        role="grid"
        aria-label={monthLabel(month)}
        className="grid grid-cols-7 gap-1 text-center"
      >
        {WEEKDAYS.map((day) => (
          <span key={day} role="columnheader" className="text-xs font-medium text-muted-foreground">
            {day}
          </span>
        ))}
        {gridDays(month).map((date) => {
          const disabled = isDisabled?.(date) ?? false;
          return (
            <button
              key={date}
              type="button"
              role="gridcell"
              disabled={disabled}
              aria-selected={date === selected}
              aria-current={date === today ? 'date' : undefined}
              onClick={() => onSelect(date)}
              className={cn(
                'grid size-9 place-items-center rounded-md text-sm tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                date.slice(0, 7) !== month && 'text-muted-foreground/60',
                date === today && 'font-bold text-primary',
                date === selected ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                disabled && 'cursor-not-allowed opacity-35 hover:bg-transparent',
              )}
            >
              {Number(date.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
