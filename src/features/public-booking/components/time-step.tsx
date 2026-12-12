'use client';

import { CalendarX } from 'lucide-react';

import { cn } from 'cn';
import { formatDate } from '@/shared/lib/time/format';
import { addDays } from '@/shared/lib/time/zoned';

import type { Slot } from '../hooks/use-booking-flow';
import { useFreeTimes } from '../hooks/use-free-times';

const DAYS = 14;

type Props = {
  slug: string;
  today: string;
  serviceId: string;
  staffId: string | null;
  date: string;
  onDate: (date: string) => void;
  onSlot: (slot: Slot) => void;
};

/** Two weeks of days to swipe through, and the real free times on the chosen one. */
export function TimeStep({ slug, today, serviceId, staffId, date, onDate, onSlot }: Props) {
  const { times, failed } = useFreeTimes(slug, serviceId, date);
  const offered = (times ?? []).filter((slot) => !staffId || slot.staffId === staffId);
  // With "first available", one button per time, whoever is free.
  const unique = offered.filter((slot, i) => offered.findIndex((s) => s.time === slot.time) === i);
  const days = Array.from({ length: DAYS }, (_, i) => addDays(today, i));
  return (
    <div className="flex flex-col gap-5">
      <div
        className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2"
        role="group"
        aria-label="Choose a day"
      >
        {days.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => onDate(day)}
            aria-pressed={day === date}
            className={cn(
              'flex min-w-16 snap-start flex-col items-center rounded-2xl border bg-card px-3 py-2.5 transition-all outline-none hover:border-primary/50 focus-visible:ring-4 focus-visible:ring-ring/30',
              day === date &&
                'scale-105 border-primary bg-primary text-primary-foreground shadow-lg',
            )}
          >
            <span className="text-xs opacity-80">{formatDate(day, { weekday: 'short' })}</span>
            <span className="text-lg font-semibold">{formatDate(day, { day: 'numeric' })}</span>
            <span className="text-xs opacity-80">{formatDate(day, { month: 'short' })}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="min-h-40">
        {times === null ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" aria-label="Loading times">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className="h-11 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : unique.length === 0 ? (
          <p className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
            <CalendarX className="size-6" aria-hidden="true" />
            {failed
              ? "We couldn't load times. Please try again."
              : 'No free times on this day. Try another day.'}
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {unique.map((slot, i) => (
              <button
                key={slot.time}
                type="button"
                onClick={() => onSlot(slot)}
                style={{ animationDelay: `${i * 25}ms` }}
                className="h-11 animate-pop rounded-xl border bg-card font-medium tabular-nums transition-colors outline-none hover:border-primary hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring/30"
              >
                {slot.time}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
