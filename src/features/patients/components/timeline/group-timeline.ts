import type { TimelineEvent } from './timeline-types';

const DAY = 86_400_000;

export type TimelineGroup = {
  key: string;
  label: string;
  items: { event: TimelineEvent; gap: string | null }[];
};

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} earlier`;

/** "3 weeks earlier": the quiet stretch between two events, or null within the same day. */
export function gapLabel(newer: Date, older: Date): string | null {
  const days = Math.floor((newer.getTime() - older.getTime()) / DAY);
  if (days < 1) return null;
  if (days < 14) return plural(days, 'day');
  if (days < 56) return plural(Math.round(days / 7), 'week');
  if (days < 730) return plural(Math.round(days / 30.44), 'month');
  return plural(Math.round(days / 365.25), 'year');
}

/** Events, newest first, in their groups (usually months), each with the gap since the next one. */
export function groupTimeline(events: TimelineEvent[]): TimelineGroup[] {
  const groups: TimelineGroup[] = [];
  events.forEach((event, i) => {
    const previous = events[i - 1];
    const gap = previous ? gapLabel(previous.at, event.at) : null;
    const last = groups.at(-1);
    if (last?.key === event.group.key) last.items.push({ event, gap });
    else groups.push({ ...event.group, items: [{ event, gap }] });
  });
  return groups;
}
