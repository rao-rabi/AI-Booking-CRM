'use client';

import { useDraggable } from '@dnd-kit/core';
import { cn } from 'cn';
import { memo } from 'react';

import { clockTime } from '@/shared/lib/time/zoned';

import type { DayBooking } from '../data/day-schedule';
import { CardContent } from './card-content';
import { PX_PER_MIN } from './grid-geometry';

type Props = {
  booking: DayBooking;
  startMin: number;
  topMin: number;
  lane: number;
  lanes: number;
  colour: string;
  clinicianInitials?: string;
  /** Stable across renders, so unchanged cards skip re-rendering. */
  onOpen: (booking: DayBooking) => void;
};

const MOVABLE = new Set(['pending', 'confirmed']);

export const AppointmentCard = memo(function AppointmentCard(props: Props) {
  const { booking, startMin, topMin, lane, lanes, colour } = props;
  const durationMin = (booking.endsAt.getTime() - booking.startsAt.getTime()) / 60_000;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: booking.id,
    disabled: !MOVABLE.has(booking.status),
  });
  const range = `${clockTime(startMin)} – ${clockTime(startMin + durationMin)}`;

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={() => props.onOpen(booking)}
      {...listeners}
      {...attributes}
      // Dragging is mouse-only; keyboard and touch users move bookings from the details dialog.
      aria-roledescription={undefined}
      aria-describedby={undefined}
      aria-disabled={undefined}
      aria-label={`${range} ${booking.patientName}, ${booking.serviceName}`}
      title={`${range} · ${booking.patientName} · ${booking.serviceName}`}
      style={{
        top: (startMin - topMin) * PX_PER_MIN + 1,
        height: Math.max(durationMin * PX_PER_MIN - 3, 22),
        left: `calc(${(lane / lanes) * 100}% + 3px)`,
        width: `calc(${100 / lanes}% - 6px)`,
        backgroundColor: `color-mix(in oklab, ${colour} 10%, var(--color-card))`,
        borderColor: `color-mix(in oklab, ${colour} 28%, var(--color-card))`,
        borderLeftColor: colour,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
      }}
      className={cn(
        'absolute z-10 flex flex-col gap-0.5 overflow-hidden rounded-lg border border-l-[3px] px-2 py-1.5 text-left text-xs outline-none hover:z-20 hover:shadow-md focus-visible:z-20 focus-visible:ring-[3px] focus-visible:ring-ring/50',
        // Animating transform would make the card trail behind the pointer while dragging.
        isDragging
          ? 'z-30 cursor-grabbing opacity-90 shadow-xl ring-2 ring-primary'
          : 'transition-shadow',
        booking.status === 'pending' && 'border-dashed',
        (booking.status === 'completed' || booking.status === 'no_show') && 'opacity-75',
        MOVABLE.has(booking.status) && !isDragging && 'md:cursor-grab',
      )}
    >
      <CardContent
        status={booking.status}
        patientName={booking.patientName}
        serviceName={booking.serviceName}
        startMin={startMin}
        durationMin={durationMin}
        narrow={lanes >= 2}
        colour={colour}
        initials={props.clinicianInitials}
      />
    </button>
  );
});
