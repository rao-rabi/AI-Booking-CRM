'use client';

import { useDroppable } from '@dnd-kit/core';
import { cn } from 'cn';

import { clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DayBooking, DayStaff } from '../data/day-schedule';
import { BookingCard } from './booking-card';
import { PX_PER_MIN, STEP_MIN } from './grid-geometry';
import { NowLine } from './now-line';

type Props = {
  member: DayStaff;
  bookings: DayBooking[];
  window: { startMin: number; endMin: number };
  timeZone: string;
  hiddenOnPhone: boolean;
  showNow: boolean;
  /** Optimistic start minutes for bookings being moved. */
  moved: Record<string, number>;
  onOpenBooking: (booking: DayBooking) => void;
  onPickSlot: (staffId: string, time: string) => void;
};

export function DayColumn(props: Props) {
  const { member, bookings, window, timeZone, moved, onOpenBooking, onPickSlot } = props;
  const { setNodeRef, isOver } = useDroppable({ id: member.id });
  const height = (window.endMin - window.startMin) * PX_PER_MIN;

  function pickSlot(event: React.MouseEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const offset = event.nativeEvent.offsetY / PX_PER_MIN;
    const minute = window.startMin + Math.floor(offset / STEP_MIN) * STEP_MIN;
    onPickSlot(member.id, clockTime(minute));
  }

  return (
    <div
      className={cn(
        'min-w-0 flex-1 border-l first:border-l-0 md:min-w-44',
        props.hiddenOnPhone && 'hidden md:block',
      )}
    >
      <div className="sticky top-0 z-20 hidden h-12 items-center gap-2 border-b bg-card px-3 md:flex">
        <span
          aria-hidden="true"
          className="size-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: member.colour }}
        />
        <span className="truncate text-sm font-semibold">{member.name}</span>
        <span className="ml-auto text-xs text-muted-foreground tabular-nums">
          {bookings.length}
        </span>
      </div>
      {/* Clicking empty space starts a booking there; the "+" button is the keyboard route. */}
      <div
        ref={setNodeRef}
        onClick={pickSlot}
        style={{ height }}
        className={cn(
          'relative bg-[linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-size-[100%_96px]',
          isOver && 'bg-accent/60',
        )}
      >
        {props.showNow ? <NowLine timeZone={timeZone} window={window} /> : null}
        {bookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            startMin={moved[booking.id] ?? minuteOfDay(booking.startsAt, timeZone)}
            topMin={window.startMin}
            colour={member.colour}
            onOpen={() => onOpenBooking(booking)}
          />
        ))}
      </div>
    </div>
  );
}
