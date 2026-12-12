'use client';

import { type DragEndEvent, MouseSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useCallback, useOptimistic, useRef } from 'react';

import { addMinutes, clockTime, minuteOfDay, zonedTime } from '@/shared/lib/time/zoned';

import { moveBookingAction } from '../api/booking-actions';
import type { DayBooking } from '../data/day-schedule';
import { snappedMinute } from '../components/grid-geometry';
import type { DropTarget, MinuteRange } from '../components/slot-column';
import { useBookingMutation } from './use-booking-mutation';

type Move = { id: string; staffId: string; startsAt: Date; endsAt: Date };
type Options = { bookings: DayBooking[]; timeZone: string; window: MinuteRange };

/**
 * Drag to reschedule: works out the new clinician, day and time, shows the move at once,
 * and lets the server confirm or refuse it (the card snaps back with a message if refused).
 */
export function useScheduleDrag({ bookings, timeZone, window }: Options) {
  const [moves, addMove] = useOptimistic<Move[], Move>([], (state, move) => [...state, move]);
  const { error, run } = useBookingMutation();
  // A drag ends with a click on the card; this stops that click opening the dialog.
  const dragged = useRef(false);
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }));

  const shown = bookings.map((booking) => {
    const move = moves.findLast((m) => m.id === booking.id);
    return move ? { ...booking, ...move } : booking;
  });

  function onDragEnd({ active, over, delta }: Pick<DragEndEvent, 'active' | 'over' | 'delta'>) {
    const booking = bookings.find((b) => b.id === active.id);
    const target = over?.data.current as DropTarget | undefined;
    if (!booking || !target) return;
    dragged.current = true;
    setTimeout(() => (dragged.current = false), 0);

    const from = minuteOfDay(booking.startsAt, timeZone);
    const minute = snappedMinute(from, delta.y, window);
    const staffId = target.staffId ?? booking.staffId;
    const time = clockTime(minute);
    const startsAt = zonedTime(target.date, time, timeZone);
    if (startsAt.getTime() === booking.startsAt.getTime() && staffId === booking.staffId) return;

    const endsAt = addMinutes(
      startsAt,
      (booking.endsAt.getTime() - booking.startsAt.getTime()) / 60_000,
    );
    run(async () => {
      addMove({ id: booking.id, staffId, startsAt, endsAt });
      return moveBookingAction({ bookingId: booking.id, staffId, date: target.date, time });
    });
  }

  const wasDragging = useCallback(() => dragged.current, []);
  return { sensors, onDragEnd, shown, error, wasDragging };
}
