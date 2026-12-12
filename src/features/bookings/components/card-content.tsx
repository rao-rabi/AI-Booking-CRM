import { cn } from 'cn';
import { CheckCircle2 } from 'lucide-react';
import { memo } from 'react';

import { clockTime } from '@/shared/lib/time/zoned';

import type { BookingStatus } from '../data/booking-repo';

type Props = {
  status: BookingStatus;
  patientName: string;
  serviceName: string;
  startMin: number;
  durationMin: number;
  narrow: boolean;
  colour: string;
  initials?: string;
};

const PILL: Partial<Record<BookingStatus, { label: string; className: string }>> = {
  pending: { label: 'Pending', className: 'bg-warning-soft text-warning' },
  no_show: { label: 'FTA', className: 'bg-destructive-soft text-destructive' },
};

/**
 * The inside of an appointment card. Memoised on plain values: a drag re-renders every
 * draggable wrapper, and this keeps that to a cheap shell instead of the whole card.
 */
export const CardContent = memo(function CardContent(props: Props) {
  const { status, startMin, durationMin, narrow, initials } = props;
  // Short or side-by-side cards switch to one line, so nothing is clipped.
  const short = durationMin < 40;
  const pill = PILL[status];
  const range = `${clockTime(startMin)} – ${clockTime(startMin + durationMin)}`;
  return (
    <>
      <span className="flex min-w-0 items-center gap-1.5 whitespace-nowrap">
        <span className="font-medium text-muted-foreground tabular-nums">
          {short || narrow ? clockTime(startMin) : range}
        </span>
        {short ? (
          <span className="min-w-0 truncate font-semibold text-foreground">
            {props.patientName}
          </span>
        ) : null}
        {status === 'completed' ? (
          <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-label="Attended" />
        ) : null}
        {pill && !narrow ? (
          <span className={cn('rounded px-1 text-[0.625rem] font-semibold', pill.className)}>
            {pill.label}
          </span>
        ) : null}
        {initials && !narrow ? (
          <span
            className="ml-auto grid size-5 shrink-0 place-items-center rounded-full text-[0.5625rem] font-bold text-white"
            style={{ backgroundColor: props.colour }}
            aria-hidden="true"
          >
            {initials}
          </span>
        ) : null}
      </span>
      {short ? null : (
        <span className="truncate text-[0.8125rem] font-semibold text-foreground">
          {props.patientName}
        </span>
      )}
      {durationMin >= 40 && !narrow ? (
        <span className="truncate text-muted-foreground">{props.serviceName}</span>
      ) : null}
    </>
  );
});
