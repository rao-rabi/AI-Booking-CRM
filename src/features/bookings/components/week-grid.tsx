'use client';

import { cn } from 'cn';
import Link from 'next/link';

import { localDate, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DayBooking, DaySchedule } from '../data/day-schedule';
import { AppointmentCard } from './appointment-card';
import { initialsOf, openMinutes, rangeWindow } from './grid-geometry';
import { layoutLanes } from './layout-lanes';
import { SlotColumn } from './slot-column';
import { TimeAxis } from './time-axis';

type Props = {
  schedule: DaySchedule;
  dates: string[];
  bookings: DayBooking[];
  today: string;
  defaultStaffId: string;
  onOpen: (booking: DayBooking) => void;
  onPick: (slot: { staffId: string; date: string; time: string }) => void;
};

const dayHeading = (date: string) => {
  const at = new Date(`${date}T12:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(at);
  return { weekday: part({ weekday: 'short' }), day: part({ day: 'numeric' }) };
};

/** The week at a glance: a column per open day, every clinician's appointments side by side. */
export function WeekGrid({
  schedule,
  dates,
  bookings,
  today,
  defaultStaffId,
  onOpen,
  onPick,
}: Props) {
  const window = rangeWindow(schedule.openingHours, dates);
  const tz = schedule.timeZone;
  const staffById = new Map(schedule.staff.map((s) => [s.id, s]));
  return (
    <div className="flex min-w-full">
      <TimeAxis window={window} />
      {dates.map((date) => {
        const own = bookings.filter((b) => localDate(b.startsAt, tz) === date);
        const lanes = layoutLanes(own);
        const heading = dayHeading(date);
        return (
          <div key={date} className="min-w-36 flex-1 border-l first:border-l-0">
            <Link
              href={`/schedule?view=day&date=${date}`}
              className={cn(
                'sticky top-0 z-20 flex h-12 items-center gap-2 border-b bg-card/95 px-3 backdrop-blur outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50',
                date === today && 'text-primary',
              )}
            >
              <span className="text-sm font-medium">{heading.weekday}</span>
              <span
                className={cn(
                  'grid size-7 place-items-center rounded-full text-sm font-bold tabular-nums',
                  date === today && 'bg-primary text-primary-foreground',
                )}
              >
                {heading.day}
              </span>
              <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                {own.length}
              </span>
            </Link>
            <SlotColumn
              target={{ date }}
              window={window}
              open={openMinutes(schedule.openingHours, date)}
              timeZone={tz}
              showNow={date === today}
              label={`${heading.weekday} ${heading.day}, click a free time to book`}
              onPick={(time) => onPick({ staffId: defaultStaffId, date, time })}
            >
              {own.map((booking) => {
                const member = staffById.get(booking.staffId);
                return (
                  <AppointmentCard
                    key={booking.id}
                    booking={booking}
                    startMin={minuteOfDay(booking.startsAt, tz)}
                    topMin={window.startMin}
                    lane={lanes.get(booking.id) ?? { lane: 0, lanes: 1 }}
                    colour={member?.colour ?? 'var(--color-muted-foreground)'}
                    clinicianInitials={member ? initialsOf(member.name) : undefined}
                    onOpen={() => onOpen(booking)}
                  />
                );
              })}
            </SlotColumn>
          </div>
        );
      })}
    </div>
  );
}
