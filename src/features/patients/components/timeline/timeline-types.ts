import type { LucideIcon } from 'lucide-react';

import type { Tone } from '../tones';

/** How one kind of event looks: its name in the summary, its icon and its colour. */
export type EventKind = { label: string; icon: LucideIcon; tone: Tone };

/** One thing that happened, already worded and dated on the server. */
export type TimelineEvent = {
  id: string;
  at: Date;
  kind: string;
  title: string;
  meta: string;
  detail?: string;
  /** How many identical events in a row this one stands for. */
  times?: number;
  group: { key: string; label: string };
};
