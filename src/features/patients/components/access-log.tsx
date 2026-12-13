import type { AccessEntry } from '../data/medical-repo';
import { toAccessEvents } from './access-events';
import { Timeline } from './timeline/timeline';

type Props = { entries: AccessEntry[]; viewerId: string; timeZone: string };

/** Who opened or changed this record and when, as UK GDPR expects for health data. */
export function AccessLog({ entries, viewerId, timeZone }: Props) {
  const events = toAccessEvents(entries, viewerId, timeZone, new Date());
  const people = new Set(entries.flatMap((e) => (e.userId ? [e.userId] : []))).size;
  return (
    <Timeline
      kindSet="access"
      title="Who has seen this record"
      highlights={[
        `Latest ${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}`,
        `${people} ${people === 1 ? 'person' : 'people'}`,
        'Every opening and change is logged',
      ]}
      events={events}
      empty="Nobody has opened this record yet."
    />
  );
}
