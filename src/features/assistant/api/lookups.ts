import { getDiaryForMember, searchPatientsForMember } from '@/features/bookings';
import { getRevenuePenceForMember } from '@/features/insights';
import { getPatientRecord, getPatients } from '@/features/patients';
import { getWaitlist } from '@/features/waitlist';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import type { SignedInMember } from '@/shared/lib/security/membership';
import { addDays, zonedTime } from '@/shared/lib/time/zoned';

import type { Lookups } from '../data/answer';
import { countMetric } from '../data/stats-repo';

/** Each lookup goes through the owning feature's read API, so RLS and logging still apply. */
export function memberLookups(member: SignedInMember, timeZone: string, today: string): Lookups {
  const day = (date: string) => zonedTime(date, '00:00', timeZone);
  return {
    today,
    timeZone,
    now: new Date(),
    diary: getDiaryForMember,
    findPatients: async (name) => (await searchPatientsForMember(name)) ?? [],
    // Opening a patient through Molly is logged as a view, exactly like opening the record.
    patient: async (id) => {
      const record = await getPatientRecord(id);
      if (!record) return null;
      const { details, medical, clinical } = record;
      return {
        ...details,
        allergies: medical.allergies,
        visits: medical.visits,
        medical: clinical ? medical.profile : null,
      };
    },
    patientList: (list) => getPatients({ view: list }, timeZone),
    count: (metric, from, days) =>
      withRls(getDb(), member.userId, (tx) =>
        countMetric(tx, member.workspaceId, metric, {
          from: day(from),
          to: day(addDays(from, days)),
        }),
      ),
    revenuePence: (from, days) =>
      getRevenuePenceForMember(member, {
        from: day(from),
        to: day(addDays(from, days)),
        timeZone,
      }),
    waitlist: async () => {
      const { entries, matches } = await getWaitlist(undefined, timeZone);
      return {
        waiting: entries.length,
        gaps: matches.map(({ gap, candidates }) => ({
          startsAt: gap.startsAt,
          clinician: gap.staffName,
          fits: candidates.length,
        })),
      };
    },
  };
}
