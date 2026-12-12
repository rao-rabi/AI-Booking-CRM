'use client';

import { useDraggable } from '@dnd-kit/core';
import { cn } from 'cn';
import { CheckCircle2 } from 'lucide-react';

import { clockTime } from '@/shared/lib/time/zoned';

import type { DayBooking } from '../data/day-schedule';
import { PX_PER_MIN } from './grid-geometry';
import type { Lane } from './layout-lanes';

type Props = {
  booking: DayBooking;
  startMin: number;
  topMin: number;
  lane: Lane;
  colour: string;
  clinicianInitials?: string;
  onOpen: () => void;
};

const MOVABLE = new Set(['pending', 'confirmed']);
const PILL: Partial<Record<DayBooking['status'], { label: string; className: string }>> = {
  pending: { label: 'Pending', className: 'bg-warning-soft text-warning' },
  no_show: { label: 'FTA', className: 'bg-destructive-soft text-destructive' },
};

export function AppointmentCard(props: Props) {
  const { booking, startMin, topMin, lane, colour, onOpen } = props;
  const durationMin = (booking.endsAt.getTime() - booking.startsAt.getTime()) / 60_000;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: booking.id,
    disabled: !MOVABLE.has(booking.status),
  });
  // Short or side-by-side cards switch to one line, so nothing is clipped.
  const short = durationMin < 40;
  const narrow = lane.lanes >= 2;
  const pill = PILL[booking.status];
  const range = `${clockTime(startMin)} – ${clockTime(startMin + durationMin)}`;

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onOpen}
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
        left: `calc(${(lane.lane / lane.lanes) * 100}% + 3px)`,
        width: `calc(${100 / lane.lanes}% - 6px)`,
        backgroundColor: `color-mix(in oklab, ${colour} 10%, white)`,
        borderColor: `color-mix(in oklab, ${colour} 28%, white)`,
        borderLeftColor: colour,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
      }}
      className={cn(
        'group absolute z-10 flex flex-col gap-0.5 overflow-hidden rounded-lg border border-l-[3px] px-2 py-1.5 text-left text-xs transition-[box-shadow,transform] outline-none hover:z-20 hover:shadow-md focus-visible:z-20 focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-safe:hover:-translate-y-px',
        booking.status === 'pending' && 'border-dashed',
        (booking.status === 'completed' || booking.status === 'no_show') && 'opacity-75',
        MOVABLE.has(booking.status) && 'md:cursor-grab',
        isDragging && 'z-30 cursor-grabbing opacity-90 shadow-xl ring-2 ring-primary',
      )}
    >
      <span className="flex min-w-0 items-center gap-1.5 whitespace-nowrap">
        <span className="font-medium text-muted-foreground tabular-nums">
          {short || narrow ? clockTime(startMin) : range}
        </span>
        {short ? (
          <span className="min-w-0 truncate font-semibold text-foreground">
            {booking.patientName}
          </span>
        ) : null}
        {booking.status === 'completed' ? (
          <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-label="Attended" />
        ) : null}
        {pill && !narrow ? (
          <span className={cn('rounded px-1 text-[0.625rem] font-semibold', pill.className)}>
            {pill.label}
          </span>
        ) : null}
        {props.clinicianInitials && !narrow ? (
          <span
            className="ml-auto grid size-5 shrink-0 place-items-center rounded-full text-[0.5625rem] font-bold text-white"
            style={{ backgroundColor: colour }}
            aria-hidden="true"
          >
            {props.clinicianInitials}
          </span>
        ) : null}
      </span>
      {short ? null : (
        <span className="truncate text-[0.8125rem] font-semibold text-foreground">
          {booking.patientName}
        </span>
      )}
      {durationMin >= 40 && !narrow ? (
        <span className="truncate text-muted-foreground">{booking.serviceName}</span>
      ) : null}
    </button>
  );
}
