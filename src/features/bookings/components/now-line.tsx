'use client';

import { minuteOfDay } from '@/shared/lib/time/zoned';

import { useNow } from '../hooks/use-now';
import { PX_PER_MIN } from './grid-geometry';

type Props = { timeZone: string; window: { startMin: number; endMin: number } };

/** A line across the grid at the current time; hidden outside opening hours. */
export function NowLine({ timeZone, window }: Props) {
  const minute = minuteOfDay(useNow(), timeZone);
  if (minute < window.startMin || minute > window.endMin) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
      style={{ top: (minute - window.startMin) * PX_PER_MIN }}
    >
      <span className="h-0.5 flex-1 bg-destructive" />
    </div>
  );
}
