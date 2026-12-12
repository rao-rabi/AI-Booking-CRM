import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';
import { localDate } from '@/shared/lib/time/zoned';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

import { loadService } from '../data/booking-options';
import { loadDaySchedule } from '../data/day-schedule';
import { suggestSlot, type SuggestedSlot, type TimeOfDay } from '../use-cases/suggest-slot';

// Two weeks: a patient asking by message expects something soon.
const SEARCH_DAYS = 14;

type Request = {
  serviceId: string;
  staffId: string | null;
  fromDate: string | null;
  timeOfDay: TimeOfDay;
  notBefore: string | null;
};

/** Read-only: the earliest free time matching a request, read as the signed-in member. */
export async function suggestSlotForMember(request: Request): Promise<SuggestedSlot> {
  const member = await requireMember();
  const { timeZone } = await getWorkspaceSummary(member);
  const today = localDate(new Date(), timeZone);
  const from = request.fromDate && request.fromDate > today ? request.fromDate : today;
  return withRls(getDb(), member.userId, async (tx) => {
    const service = await loadService(tx, member.workspaceId, request.serviceId);
    const schedule = await loadDaySchedule(tx, member.workspaceId, from, SEARCH_DAYS);
    if (!service || !schedule) return null;
    return suggestSlot(schedule, { ...request, service, now: new Date() });
  });
}
