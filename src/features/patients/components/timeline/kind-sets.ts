import {
  Ban,
  CalendarCheck2,
  CalendarClock,
  CalendarX2,
  Eye,
  FilePlus2,
  MessageSquareText,
  PencilLine,
  Stethoscope,
  Trash2,
} from 'lucide-react';

import type { EventKind } from './timeline-types';

const HISTORY = {
  booked: { label: 'Booked', icon: CalendarClock, tone: 'primary' },
  attended: { label: 'Attended', icon: CalendarCheck2, tone: 'success' },
  missed: { label: 'FTA', icon: CalendarX2, tone: 'danger' },
  cancelled: { label: 'Cancelled', icon: Ban, tone: 'muted' },
  treatment: { label: 'Treatment', icon: Stethoscope, tone: 'primary' },
  message: { label: 'Message', icon: MessageSquareText, tone: 'muted' },
} satisfies Record<string, EventKind>;

const ACCESS = {
  view: { label: 'Opened', icon: Eye, tone: 'muted' },
  create: { label: 'Added', icon: FilePlus2, tone: 'success' },
  update: { label: 'Changed', icon: PencilLine, tone: 'warning' },
  delete: { label: 'Removed', icon: Trash2, tone: 'danger' },
} satisfies Record<string, EventKind>;

export type HistoryKind = keyof typeof HISTORY;

/** Kinds are looked up by name in the browser: icons can't travel from server to client as props. */
export const KIND_SETS: Record<'history' | 'access', Record<string, EventKind>> = {
  history: HISTORY,
  access: ACCESS,
};
