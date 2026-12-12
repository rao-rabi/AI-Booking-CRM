import { cn } from 'cn';
import { CalendarPlus } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/shared/components/ui/button';
import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DayBooking, DaySchedule } from '../data/day-schedule';
import { BookingStatusBadge } from './booking-status';
import { scheduleHref } from './schedule-href';

type Props = {
  schedule: DaySchedule;
  dates: string[];
  focus: string;
  today: string;
  staff?: string;
  bookings: DayBooking[];
  onOpen: (booking: DayBooking) => void;
  onAdd: (date: string) => void;
};

const part = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  );

/** The week on a phone: a strip of days, then the chosen day as a list of cards. */
export function WeekAgenda({
  schedule,
  dates,
  focus,
  today,
  staff,
  bookings,
  onOpen,
  onAdd,
}: Props) {
  const tz = schedule.timeZone;
  const onDay = (date: string) => bookings.filter((b) => localDate(b.startsAt, tz) === date);
  const selected = dates.includes(focus) ? focus : (dates[0] ?? focus);
  const colourOf = (id: string) => schedule.staff.find((s) => s.id === id)?.colour;
  const nameOf = (id: string) => schedule.staff.find((s) => s.id === id)?.name;

  return (
    <div className="flex flex-col gap-4 md:hidden">
      <nav aria-label="Days" className="grid grid-flow-col gap-1.5">
        {dates.map((date) => (
          <Link
            key={date}
            href={scheduleHref({ view: 'week', date, staff })}
            aria-current={date === selected ? 'date' : undefined}
            className={cn(
              'flex flex-col items-center gap-0.5 rounded-lg border py-2 text-xs',
              date === selected ? 'border-primary bg-primary text-primary-foreground' : 'bg-card',
              date === today && date !== selected && 'border-primary text-primary',
            )}
          >
            <span>{part(date, { weekday: 'short' })}</span>
            <span className="text-base font-bold tabular-nums">
              {part(date, { day: 'numeric' })}
            </span>
            <span className="tabular-nums opacity-80">{onDay(date).length}</span>
          </Link>
        ))}
      </nav>
      <ul className="flex flex-col gap-2">
        {onDay(selected).map((booking) => (
          <li key={booking.id}>
            <button
              type="button"
              onClick={() => onOpen(booking)}
              className="flex w-full items-center gap-3 rounded-xl border border-l-4 bg-card p-3 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              style={{ borderLeftColor: colourOf(booking.staffId) }}
            >
              <span className="w-12 font-semibold tabular-nums">
                {clockTime(minuteOfDay(booking.startsAt, tz))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{booking.patientName}</span>
                <span className="block truncate text-sm text-muted-foreground">
                  {booking.serviceName} · {nameOf(booking.staffId)}
                </span>
              </span>
              {booking.status === 'confirmed' ? null : (
                <BookingStatusBadge status={booking.status} />
              )}
            </button>
          </li>
        ))}
      </ul>
      {onDay(selected).length === 0 ? (
        <p className="rounded-xl border border-dashed bg-card px-4 py-8 text-center text-sm text-muted-foreground">
          No appointments on {part(selected, { weekday: 'long', day: 'numeric', month: 'long' })}.
        </p>
      ) : null}
      <Button variant="outline" onClick={() => onAdd(selected)}>
        <CalendarPlus aria-hidden="true" /> Add appointment on{' '}
        {part(selected, { weekday: 'short', day: 'numeric' })}
      </Button>
    </div>
  );
}
