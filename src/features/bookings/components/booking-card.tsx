'use client';

import { useDraggable } from '@dnd-kit/core';
import { cn } from 'cn';

import { clockTime } from '@/shared/lib/time/zoned';

import type { DayBooking } from '../data/day-schedule';
import { BookingStatusBadge } from './booking-status';
import { PX_PER_MIN } from './grid-geometry';

type Props = {
  booking: DayBooking;
  startMin: number;
  topMin: number;
  colour: string;
  onOpen: () => void;
};

const MOVABLE = new Set(['pending', 'confirmed']);

export function BookingCard({ booking, startMin, topMin, colour, onOpen }: Props) {
  const durationMin = (booking.endsAt.getTime() - booking.startsAt.getTime()) / 60_000;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: booking.id,
    disabled: !MOVABLE.has(booking.status),
  });
  const short = durationMin < 40;

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onOpen}
      {...listeners}
      {...attributes}
      // Dragging is mouse-only; keyboard and touch users move bookings from the details dialog,
      // so screen readers should not announce drag instructions.
      aria-roledescription={undefined}
      aria-describedby={undefined}
      // A card that cannot be dragged still opens its details, so it is never disabled.
      aria-disabled={undefined}
      aria-label={`${clockTime(startMin)} ${booking.patientName}, ${booking.serviceName}`}
      style={{
        top: (startMin - topMin) * PX_PER_MIN,
        height: Math.max(durationMin * PX_PER_MIN - 2, 22),
        borderLeftColor: colour,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
      }}
      className={cn(
        'absolute inset-x-1 z-10 flex flex-col overflow-hidden rounded-md border border-l-4 px-2 py-1 text-left text-xs shadow-xs transition-shadow outline-none hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50',
        booking.status === 'pending' && 'border-dashed bg-warning-soft',
        booking.status === 'confirmed' && 'bg-card',
        booking.status === 'completed' && 'bg-muted text-muted-foreground',
        booking.status === 'no_show' && 'bg-destructive-soft',
        MOVABLE.has(booking.status) && 'md:cursor-grab',
        isDragging && 'z-30 cursor-grabbing shadow-lg ring-2 ring-primary',
      )}
    >
      <span className={cn('flex items-center gap-1.5', short && 'flex-wrap')}>
        <span className="font-semibold tabular-nums">{clockTime(startMin)}</span>
        <span className="truncate font-medium">{booking.patientName}</span>
      </span>
      {short ? null : <span className="truncate text-muted-foreground">{booking.serviceName}</span>}
      {!short && booking.status !== 'confirmed' ? (
        <span className="mt-auto">
          <BookingStatusBadge status={booking.status} />
        </span>
      ) : null}
    </button>
  );
}
