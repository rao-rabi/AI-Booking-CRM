'use client';

import { DndContext } from '@dnd-kit/core';
import { cn } from 'cn';
import { useCallback, useState } from 'react';

import { addDays, weekdayOf } from '@/shared/lib/time/zoned';

import type { ScheduleView } from '../api/get-schedule-view';
import type { DayBooking } from '../data/day-schedule';
import { useScheduleDrag } from '../hooks/use-schedule-drag';
import { BookingDetailsDialog } from './booking-details-dialog';
import { ClinicianFilter } from './clinician-filter';
import { DayGrid } from './day-grid';
import { FormError } from './form-error';
import { dayWindow, rangeWindow } from './grid-geometry';
import { NewBookingDialog } from './new-booking-dialog';
import { ScheduleToolbar } from './schedule-toolbar';
import type { SlotValue } from './slot-fields';
import { WeekAgenda } from './week-agenda';
import { WeekGrid } from './week-grid';

type Props = { view: ScheduleView; staff?: string; openNew: boolean };
type Open = { kind: 'new'; slot: SlotValue } | { kind: 'details'; booking: DayBooking } | null;

export function ScheduleBoard({ view, staff, openNew }: Props) {
  const { mode, focus, schedule, options, today } = view;
  const loaded = Array.from({ length: schedule.days }, (_, i) => addDays(schedule.date, i));
  const openDays = loaded.filter((d) => (schedule.openingHours[weekdayOf(d)] ?? []).length > 0);
  const dates = mode === 'day' ? [focus] : openDays.length > 0 ? openDays : loaded.slice(0, 5);
  const selected = schedule.staff.find((s) => s.id === staff)?.id;
  const firstStaff = selected ?? schedule.staff[0]?.id ?? '';
  const window =
    mode === 'day'
      ? dayWindow(schedule.openingHours, focus)
      : rangeWindow(schedule.openingHours, dates);
  const drag = useScheduleDrag({
    bookings: schedule.bookings,
    timeZone: schedule.timeZone,
    window,
  });
  const [open, setOpen] = useState<Open>(
    openNew ? { kind: 'new', slot: { staffId: firstStaff, date: focus, time: '' } } : null,
  );

  const visible = drag.shown.filter((b) => !selected || b.staffId === selected);
  const counts = Object.fromEntries(
    schedule.staff.map((s) => [s.id, drag.shown.filter((b) => b.staffId === s.id).length]),
  );
  const pick = (slot: SlotValue) => setOpen({ kind: 'new', slot });
  const { wasDragging } = drag;
  // Stable, so memoised cards do not re-render when the board does.
  const details = useCallback(
    (booking: DayBooking) => {
      if (!wasDragging()) setOpen({ kind: 'details', booking });
    },
    [wasDragging],
  );

  return (
    <div className="flex flex-col gap-4">
      <ScheduleToolbar
        mode={mode}
        focus={focus}
        dates={dates}
        today={today}
        staff={selected}
        onNew={() => pick({ staffId: firstStaff, date: focus < today ? today : focus, time: '' })}
      />
      <ClinicianFilter
        mode={mode}
        focus={focus}
        staff={schedule.staff}
        selected={selected}
        counts={counts}
      />
      <FormError message={drag.error} />
      {mode === 'week' ? (
        <WeekAgenda
          schedule={schedule}
          dates={dates}
          focus={focus}
          today={today}
          staff={selected}
          bookings={visible}
          onOpen={details}
          onAdd={(date) => pick({ staffId: firstStaff, date, time: '' })}
        />
      ) : null}
      <div
        className={cn(
          'max-h-[calc(100dvh-15rem)] overflow-auto rounded-xl border bg-card shadow-xs',
          mode === 'week' && 'hidden md:block',
        )}
      >
        <DndContext sensors={drag.sensors} onDragEnd={drag.onDragEnd}>
          {mode === 'week' ? (
            <WeekGrid
              schedule={schedule}
              dates={dates}
              bookings={visible}
              today={today}
              defaultStaffId={firstStaff}
              onOpen={details}
              onPick={pick}
            />
          ) : (
            <DayGrid
              schedule={schedule}
              date={focus}
              staff={selected ? schedule.staff.filter((s) => s.id === selected) : schedule.staff}
              phoneStaffId={firstStaff}
              bookings={visible}
              isToday={focus === today}
              onOpen={details}
              onPick={pick}
            />
          )}
        </DndContext>
      </div>
      {open?.kind === 'new' ? (
        <NewBookingDialog
          schedule={schedule}
          today={today}
          options={options}
          initialSlot={open.slot}
          onClose={() => setOpen(null)}
        />
      ) : null}
      {open?.kind === 'details' ? (
        <BookingDetailsDialog
          booking={open.booking}
          schedule={schedule}
          today={today}
          options={options}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </div>
  );
}
