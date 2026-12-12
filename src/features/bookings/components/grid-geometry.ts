import type { WeeklyHours } from '@/shared/lib/db/schema/columns';
import { weekdayOf } from '@/shared/lib/time/zoned';

/** 15 minutes = 24 px: a 30-minute check-up is tall enough for two lines of text. */
export const PX_PER_MIN = 1.6;
export const STEP_MIN = 15;

const FALLBACK = { startMin: 8 * 60, endMin: 18 * 60 };

const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/** The hours the grid shows: the practice's opening hours that day, widened to whole hours. */
export function dayWindow(openingHours: WeeklyHours, date: string) {
  const shifts = openingHours[weekdayOf(date)] ?? [];
  if (shifts.length === 0) return FALLBACK;
  const startMin = Math.min(...shifts.map((s) => toMinutes(s.opens)));
  const endMin = Math.max(...shifts.map((s) => toMinutes(s.closes)));
  return { startMin: Math.floor(startMin / 60) * 60, endMin: Math.ceil(endMin / 60) * 60 };
}

/** Where a drag lands: the original start moved by the drag distance, snapped to the grid. */
export function snappedMinute(
  originalMin: number,
  deltaY: number,
  window: { startMin: number; endMin: number },
) {
  const moved = originalMin + Math.round(deltaY / PX_PER_MIN / STEP_MIN) * STEP_MIN;
  return Math.min(Math.max(moved, window.startMin), window.endMin - STEP_MIN);
}
