import { ROLE_LABELS } from '@/shared/lib/security/permissions';
import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';

import type { AccessEntry } from '../data/medical-repo';
import { dayGroup } from './timeline/time-groups';
import type { TimelineEvent } from './timeline/timeline-types';

// Repeat openings by one person within this window are one visit to the record, not several.
const SAME_VISIT_MS = 30 * 60_000;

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
  archive_status: 'the archive status',
};

function who(entry: AccessEntry, viewerId: string): string {
  if (!entry.userId) return 'System';
  if (entry.userId === viewerId) return 'You';
  return entry.role ? ROLE_LABELS[entry.role] : 'Former team member';
}

type Run = { newest: AccessEntry; oldest: AccessEntry; times: number };

const sameVisit = (run: Run | undefined, entry: AccessEntry): run is Run =>
  run !== undefined &&
  run.newest.userId === entry.userId &&
  run.newest.action === entry.action &&
  run.newest.record === entry.record &&
  run.oldest.at.getTime() - entry.at.getTime() <= SAME_VISIT_MS;

/** The audit log (newest first) as events, folding repeat openings into one with a count. */
export function toAccessEvents(
  entries: AccessEntry[],
  viewerId: string,
  timeZone: string,
  now: Date,
): TimelineEvent[] {
  const runs: Run[] = [];
  for (const entry of entries) {
    const run = runs.at(-1);
    if (
      sameVisit(run, entry) &&
      localDate(run.oldest.at, timeZone) === localDate(entry.at, timeZone)
    ) {
      run.oldest = entry;
      run.times += 1;
    } else runs.push({ newest: entry, oldest: entry, times: 1 });
  }
  const time = (at: Date) => clockTime(minuteOfDay(at, timeZone));
  const today = localDate(now, timeZone);
  return runs.map(({ newest, oldest, times }) => ({
    id: newest.id,
    at: newest.at,
    kind: newest.action,
    title: `${ACTIONS[newest.action] ?? 'Used'} ${RECORDS[newest.record] ?? newest.record}`,
    meta: `${who(newest, viewerId)} · ${times > 1 ? `${time(oldest.at)}–` : ''}${time(newest.at)}`,
    times,
    group: dayGroup(localDate(newest.at, timeZone), today),
  }));
}
