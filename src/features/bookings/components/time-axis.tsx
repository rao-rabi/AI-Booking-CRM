import { clockTime } from '@/shared/lib/time/zoned';

import { PX_PER_MIN } from './grid-geometry';

export function TimeAxis({ window }: { window: { startMin: number; endMin: number } }) {
  const hours: number[] = [];
  for (let minute = window.startMin; minute < window.endMin; minute += 60) hours.push(minute);
  return (
    <div aria-hidden="true" className="w-14 shrink-0 border-r bg-card">
      <div className="sticky top-0 z-20 hidden h-12 border-b bg-card md:block" />
      <div className="relative" style={{ height: (window.endMin - window.startMin) * PX_PER_MIN }}>
        {hours.map((minute) => (
          <span
            key={minute}
            className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums first:translate-y-0.5"
            style={{ top: (minute - window.startMin) * PX_PER_MIN }}
          >
            {clockTime(minute)}
          </span>
        ))}
      </div>
    </div>
  );
}
