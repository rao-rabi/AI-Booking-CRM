'use client';

import { useDroppable } from '@dnd-kit/core';
import { cn } from 'cn';
import { Plus } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { clockTime } from '@/shared/lib/time/zoned';

import { PX_PER_MIN, STEP_MIN } from './grid-geometry';
import { NowLine } from './now-line';

export type MinuteRange = { startMin: number; endMin: number };
export type DropTarget = { date: string; staffId?: string };

type Props = {
  target: DropTarget;
  window: MinuteRange;
  open: MinuteRange[];
  timeZone: string;
  showNow: boolean;
  label: string;
  onPick: (time: string) => void;
  children: ReactNode;
};

// New appointments default to 30 minutes, so the hover box previews that.
const GHOST_MIN = 30;

/** One droppable column: hour lines, shaded closed hours, a "+" where a booking would go. */
export function SlotColumn({
  target,
  window,
  open,
  timeZone,
  showNow,
  label,
  onPick,
  children,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: `${target.date}|${target.staffId ?? ''}`,
    data: target,
  });
  const [hover, setHover] = useState<number | null>(null);
  const top = (minute: number) => (minute - window.startMin) * PX_PER_MIN;
  const isOpen = (minute: number) => open.some((r) => minute >= r.startMin && minute < r.endMin);

  function minuteAt(event: React.MouseEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return null;
    const minute =
      window.startMin + Math.floor(event.nativeEvent.offsetY / PX_PER_MIN / STEP_MIN) * STEP_MIN;
    return isOpen(minute) ? minute : null;
  }

  return (
    <div
      ref={setNodeRef}
      // A held button means a drag is under way, so no booking preview.
      onMouseMove={(event) => setHover(event.buttons ? null : minuteAt(event))}
      onMouseLeave={() => setHover(null)}
      onClick={(event) => {
        const minute = minuteAt(event);
        if (minute !== null) onPick(clockTime(minute));
      }}
      aria-label={label}
      style={{ height: top(window.endMin) }}
      className={cn(
        'relative bg-[linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-size-[100%_96px] transition-colors',
        isOver && 'bg-accent/50',
      )}
    >
      {closedRanges(window, open).map((range) => (
        <div
          key={range.startMin}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bg-[repeating-linear-gradient(135deg,var(--color-muted)_0_6px,transparent_6px_12px)] opacity-80"
          style={{ top: top(range.startMin), height: (range.endMin - range.startMin) * PX_PER_MIN }}
        />
      ))}
      {hover !== null ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 z-0 hidden items-start gap-1 rounded-lg border-2 border-dashed border-primary/50 bg-accent/70 px-2 py-1 text-xs font-semibold text-accent-foreground [@media(hover:hover)]:flex"
          style={{ top: top(hover) + 1, height: GHOST_MIN * PX_PER_MIN - 3 }}
        >
          <Plus className="size-3.5" /> {clockTime(hover)}
        </div>
      ) : null}
      {showNow ? <NowLine timeZone={timeZone} window={window} /> : null}
      {children}
    </div>
  );
}

function closedRanges(window: MinuteRange, open: MinuteRange[]): MinuteRange[] {
  const sorted = [...open].sort((a, b) => a.startMin - b.startMin);
  const closed: MinuteRange[] = [];
  let cursor = window.startMin;
  for (const range of sorted) {
    if (range.startMin > cursor) closed.push({ startMin: cursor, endMin: range.startMin });
    cursor = Math.max(cursor, range.endMin);
  }
  if (cursor < window.endMin) closed.push({ startMin: cursor, endMin: window.endMin });
  return closed;
}
