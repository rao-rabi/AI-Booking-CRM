import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';
import { ukDate } from '@/shared/lib/time/format';

import type { AccessEntry } from '../data/medical-repo';

const ACTIONS: Record<string, string> = {
  view: 'Opened',
  create: 'Added',
  update: 'Changed',
  delete: 'Removed',
};
const RECORDS: Record<string, string> = {
  medical_record: 'the record',
  medical_profiles: 'medical history',
  allergies: 'an allergy',
  tooth_chart_entries: 'the tooth chart',
  treatment_records: 'a treatment note',
};

type Props = { entries: AccessEntry[]; viewerId: string; timeZone: string };

/** Recent openings and changes of this record, as UK GDPR expects for health data. */
export function AccessLog({ entries, viewerId, timeZone }: Props) {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {entries.map((e) => (
        <li key={e.id} className="flex flex-wrap justify-between gap-x-3">
          <span>
            {ACTIONS[e.action]} {RECORDS[e.record] ?? e.record}
            <span className="text-muted-foreground">
              {' '}
              · {e.userId === viewerId ? 'you' : e.userId ? 'a team member' : 'the system'}
            </span>
          </span>
          <span className="text-muted-foreground tabular-nums">
            {ukDate(localDate(e.at, timeZone))} {clockTime(minuteOfDay(e.at, timeZone))}
          </span>
        </li>
      ))}
    </ul>
  );
}
