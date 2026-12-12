'use client';

import { DndContext, type DragEndEvent, MouseSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useOptimistic, useRef, useState } from 'react';

import { clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import { moveBookingAction } from '../api/booking-actions';
import type { DayView } from '../api/get-day-view';
import type { DayBooking } from '../data/day-schedule';
import { useBookingMutation } from '../hooks/use-booking-mutation';
import { BookingDetailsDialog } from './booking-details-dialog';
import { ClinicianTabs } from './clinician-tabs';
import { DayColumn } from './day-column';
import { DayToolbar } from './day-toolbar';
import { FormError } from './form-error';
import { dayWindow, snappedMinute } from './grid-geometry';
import { NewBookingDialog } from './new-booking-dialog';
import type { SlotValue } from './slot-fields';
import { TimeAxis } from './time-axis';

type Props = { view: DayView; staffParam?: string; openNew: boolean };
type Open = { kind: 'new'; slot: SlotValue } | { kind: 'details'; booking: DayBooking } | null;
type Move = { id: string; staffId: string; minute: number };

export function ScheduleBoard({ view, staffParam, openNew }: Props) {
  const { schedule, options, today } = view;
  const window = dayWindow(schedule.openingHours, schedule.date);
  const selectedId =
    schedule.staff.find((s) => s.id === staffParam)?.id ?? schedule.staff[0]?.id ?? '';
  const newSlot = (staffId = selectedId, time = '') => ({ staffId, date: schedule.date, time });
  const [open, setOpen] = useState<Open>(openNew ? { kind: 'new', slot: newSlot() } : null);
  const [moves, addMove] = useOptimistic<Move[], Move>([], (state, move) => [...state, move]);
  const { error, run } = useBookingMutation();
  // A drag ends with a click on the card; this stops it opening the dialog.
  const justDragged = useRef(false);
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }));

  const placed = schedule.bookings.map((booking) => {
    const move = moves.findLast((m) => m.id === booking.id);
    return { booking, staffId: move?.staffId ?? booking.staffId, minute: move?.minute };
  });
  const movedMinutes = Object.fromEntries(
    placed.flatMap((p) => (p.minute === undefined ? [] : [[p.booking.id, p.minute]])),
  );
  const counts = Object.fromEntries(
    schedule.staff.map((s) => [s.id, placed.filter((p) => p.staffId === s.id).length]),
  );

  function onDragEnd({ active, over, delta }: DragEndEvent) {
    const booking = schedule.bookings.find((b) => b.id === active.id);
    if (!booking || !over) return;
    justDragged.current = true;
    setTimeout(() => (justDragged.current = false), 0);
    const minute = snappedMinute(minuteOfDay(booking.startsAt, schedule.timeZone), delta.y, window);
    const staffId = String(over.id);
    if (staffId === booking.staffId && minute === minuteOfDay(booking.startsAt, schedule.timeZone))
      return;
    run(async () => {
      addMove({ id: booking.id, staffId, minute });
      return moveBookingAction({
        bookingId: booking.id,
        staffId,
        date: schedule.date,
        time: clockTime(minute),
      });
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <DayToolbar
        date={schedule.date}
        today={today}
        staffParam={staffParam}
        onNew={() => setOpen({ kind: 'new', slot: newSlot() })}
      />
      <ClinicianTabs
        staff={schedule.staff}
        selectedId={selectedId}
        date={schedule.date}
        counts={counts}
      />
      <FormError message={error} />
      <div className="max-h-[calc(100dvh-14rem)] overflow-auto rounded-xl border bg-card">
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div className="flex min-w-full">
            <TimeAxis window={window} />
            {schedule.staff.map((member) => (
              <DayColumn
                key={member.id}
                member={member}
                bookings={placed.filter((p) => p.staffId === member.id).map((p) => p.booking)}
                moved={movedMinutes}
                window={window}
                timeZone={schedule.timeZone}
                hiddenOnPhone={member.id !== selectedId}
                showNow={schedule.date === today}
                onOpenBooking={(booking) =>
                  !justDragged.current && setOpen({ kind: 'details', booking })
                }
                onPickSlot={(staffId, time) =>
                  setOpen({ kind: 'new', slot: newSlot(staffId, time) })
                }
              />
            ))}
          </div>
        </DndContext>
      </div>
      {open?.kind === 'new' ? (
        <NewBookingDialog
          schedule={schedule}
          options={options}
          initialSlot={open.slot}
          onClose={() => setOpen(null)}
        />
      ) : null}
      {open?.kind === 'details' ? (
        <BookingDetailsDialog
          booking={open.booking}
          schedule={schedule}
          options={options}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </div>
  );
}
