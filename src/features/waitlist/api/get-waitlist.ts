import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';
import { minuteOfDay } from '@/shared/lib/time/zoned';

import { findPatient, loadChoices } from '../data/choices-repo';
import { listGaps, listTreatedBy } from '../data/gaps-repo';
import { listEntries } from '../data/waitlist-repo';
import { matchGaps } from '../use-cases/match-gaps';

/** Freed slots with the patients who fit them, the whole list, and what the add form needs. */
export async function getWaitlist(patientId: string | undefined, timeZone: string) {
  const member = await requireMember();
  const ws = member.workspaceId;
  const adding = z.uuid().safeParse(patientId).success ? patientId : undefined;
  return withRls(getDb(), member.userId, async (tx) => {
    const [entries, gaps, treatedBy, choices, patient] = await Promise.all([
      listEntries(tx, ws),
      listGaps(tx, ws),
      listTreatedBy(tx, ws),
      loadChoices(tx, ws),
      adding ? findPatient(tx, ws, adding) : null,
    ]);
    const located = gaps.map((gap) => ({
      ...gap,
      startMinute: minuteOfDay(gap.startsAt, timeZone),
    }));
    return { entries, matches: matchGaps(located, entries, treatedBy), choices, patient };
  });
}
export type WaitlistView = Awaited<ReturnType<typeof getWaitlist>>;
