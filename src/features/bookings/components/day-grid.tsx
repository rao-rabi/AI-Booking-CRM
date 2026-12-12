'use client';

import { cn } from 'cn';

import { workingWindows } from '@/features/availability';
import { minuteOfDay } from '@/shared/lib/time/zoned';

import type { DayBooking, DaySchedule, DayStaff } from '../data/day-schedule';
import { AppointmentCard } from './appointment-card';
import { dayWindow } from './grid-geometry';
import { layoutLanes } from './layout-lanes';
import { SlotColumn } from './slot-column';
import { TimeAxis } from './time-axis';

type Props = {
  schedule: DaySchedule;
  date: string;
  staff: DayStaff[];
  phoneStaffId: string;
  bookings: DayBooking[];
  isToday: boolean;
  onOpen: (booking: DayBooking) => void;
  onPick: (slot: { staffId: string; date: string; time: string }) => void;
};

/** One day, one column per clinician; on phones only the chosen clinician is shown. */
export function DayGrid({
  schedule,
  date,
  staff,
  phoneStaffId,
  bookings,
  isToday,
  onOpen,
  onPick,
}: Props) {
  const window = dayWindow(schedule.openingHours, date);
  const tz = schedule.timeZone;
  return (
    <div className="flex min-w-full">
      <TimeAxis window={window} />
      {staff.map((member) => {
        const own = bookings.filter((b) => b.staffId === member.id);
        const lanes = layoutLanes(own);
        const open = workingWindows(schedule, member, date).map((w) => ({
          startMin: minuteOfDay(w.startsAt, tz),
          endMin: minuteOfDay(w.endsAt, tz),
        }));
        return (
          <div
            key={member.id}
            className={cn(
              'min-w-0 flex-1 border-l first:border-l-0 md:min-w-48',
              member.id !== phoneStaffId && 'hidden md:block',
            )}
          >
            <div className="sticky top-0 z-20 hidden h-12 items-center gap-2 border-b bg-card/95 px-3 backdrop-blur md:flex">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full"
                style={{ backgroundColor: member.colour }}
              />
              <span className="truncate text-sm font-semibold">{member.name}</span>
              <span className="ml-auto rounded-full bg-muted px-2 text-xs font-medium tabular-nums">
                {own.length}
              </span>
            </div>
            <SlotColumn
              target={{ date, staffId: member.id }}
              window={window}
              open={open}
              timeZone={tz}
              showNow={isToday}
              label={`${member.name}, click a free time to book`}
              onPick={(time) => onPick({ staffId: member.id, date, time })}
            >
              {own.map((booking) => (
                <AppointmentCard
                  key={booking.id}
                  booking={booking}
                  startMin={minuteOfDay(booking.startsAt, tz)}
                  topMin={window.startMin}
                  lane={lanes.get(booking.id)?.lane ?? 0}
                  lanes={lanes.get(booking.id)?.lanes ?? 1}
                  colour={member.colour}
                  onOpen={onOpen}
                />
              ))}
            </SlotColumn>
          </div>
        );
      })}
    </div>
  );
}
