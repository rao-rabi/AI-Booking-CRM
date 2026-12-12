'use server';

import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadService } from '../data/booking-options';
import { loadDaySchedule } from '../data/day-schedule';
import { findNextFree, type NextFree } from '../use-cases/find-next-free';
import { INVALID_INPUT } from './run-booking';

// Four weeks covers holidays without scanning months of bookings.
const SEARCH_DAYS = 28;

const schema = z.object({ staffId: z.uuid(), serviceId: z.uuid(), fromDate: z.iso.date() });

export type NextFreeResult = { ok: true; next: NextFree } | { ok: false; message: string };

/** Read-only: the clinician's next free start, so a full day is never a dead end. */
export async function findNextFreeAction(raw: unknown): Promise<NextFreeResult> {
  const member = await requireMember();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: INVALID_INPUT };
  const { staffId, serviceId, fromDate } = parsed.data;

  return withRls(getDb(), member.userId, async (tx) => {
    const [schedule, service] = await Promise.all([
      loadDaySchedule(tx, member.workspaceId, fromDate, SEARCH_DAYS),
      loadService(tx, member.workspaceId, serviceId),
    ]);
    if (!schedule || !service) return { ok: false, message: INVALID_INPUT };
    return { ok: true, next: findNextFree(schedule, { staffId, service, now: new Date() }) };
  });
}
