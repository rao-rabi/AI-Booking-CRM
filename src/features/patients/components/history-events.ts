import { ukDate } from '@/shared/lib/time/format';
import { clockTime, localDate, minuteOfDay, zonedTime } from '@/shared/lib/time/zoned';

import type { Clinician, Treatment } from '../data/chart-repo';
import type { MessageEntry, Visit } from '../data/history-repo';
import type { HistoryKind } from './timeline/kind-sets';
import { monthGroup, UPCOMING } from './timeline/time-groups';
import type { TimelineEvent } from './timeline/timeline-types';

export type HistorySources = {
  visits: Visit[];
  treatments: Treatment[];
  clinicians: Clinician[];
  messages: MessageEntry[];
};

const VISIT_KINDS: Record<Visit['status'], HistoryKind> = {
  pending: 'booked',
  confirmed: 'booked',
  completed: 'attended',
  no_show: 'missed',
  cancelled: 'cancelled',
};

const CHANNELS: Record<MessageEntry['channel'], string> = {
  email: 'Email',
  whatsapp: 'WhatsApp (simulated)',
  web: 'Website form',
};

/** Appointments, treatments and messages as one story, newest first, future ones on top. */
export function toHistoryEvents(
  { visits, treatments, clinicians, messages }: HistorySources,
  timeZone: string,
  now: Date,
): TimelineEvent[] {
  const time = (at: Date) => clockTime(minuteOfDay(at, timeZone));
  const when = (at: Date) => `${ukDate(localDate(at, timeZone))}, ${time(at)}`;
  const group = (at: Date) => (at > now ? UPCOMING : monthGroup(localDate(at, timeZone)));
  const clinician = new Map(clinicians.map((c) => [c.id, c.name]));

  const events: TimelineEvent[] = [
    ...visits.map((v) => ({
      id: v.id,
      at: v.startsAt,
      kind: VISIT_KINDS[v.status],
      title: v.service,
      meta: `${when(v.startsAt)}–${time(v.endsAt)} · ${v.clinician}`,
      group: group(v.startsAt),
    })),
    ...treatments.map((t) => {
      const at = zonedTime(t.treatedOn, '12:00', timeZone);
      const by = t.staffId ? clinician.get(t.staffId) : undefined;
      return {
        id: t.id,
        at,
        kind: 'treatment',
        title: 'Treatment recorded',
        meta: [ukDate(t.treatedOn), by].filter(Boolean).join(' · '),
        detail: t.description,
        group: group(at),
      };
    }),
    ...messages.map((m) => ({
      id: m.id,
      at: m.at,
      kind: 'message',
      title: m.direction === 'inbound' ? 'Message from the patient' : 'Message to the patient',
      meta: `${when(m.at)} · ${CHANNELS[m.channel]}`,
      detail: m.preview,
      group: group(m.at),
    })),
  ];
  return events.sort((a, b) => b.at.getTime() - a.at.getTime());
}
