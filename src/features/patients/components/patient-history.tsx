import { formatDate } from '@/shared/lib/time/format';
import { localDate } from '@/shared/lib/time/zoned';

import { toHistoryEvents, type HistorySources } from './history-events';
import { Timeline } from './timeline/timeline';

type Props = { sources: HistorySources; timeZone: string };

/** Everything that has happened with this patient, as one timeline. */
export function PatientHistory({ sources, timeZone }: Props) {
  const events = toHistoryEvents(sources, timeZone, new Date());
  const attended = events.filter((e) => e.kind === 'attended').length;
  const missed = events.filter((e) => e.kind === 'missed').length;
  const oldest = events.at(-1);
  const highlights = [
    `${events.length} ${events.length === 1 ? 'event' : 'events'}`,
    oldest
      ? `Since ${formatDate(localDate(oldest.at, timeZone), { month: 'short', year: 'numeric' })}`
      : null,
    attended + missed > 0
      ? `${Math.round((attended / (attended + missed)) * 100)}% attended`
      : null,
  ].filter((text): text is string => text !== null);
  return (
    <Timeline
      kindSet="history"
      title="Patient history"
      highlights={highlights}
      events={events}
      empty="Nothing yet: appointments, treatments and messages will appear here."
    />
  );
}
