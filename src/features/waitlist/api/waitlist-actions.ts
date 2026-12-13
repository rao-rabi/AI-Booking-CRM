'use server';

import { revalidatePath } from 'next/cache';

import { createBookingAction } from '@/features/bookings';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';
import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

import { listGaps } from '../data/gaps-repo';
import { addEntry, closeEntry, findEntry } from '../data/waitlist-repo';
import { addEntrySchema, entrySchema, fillGapSchema } from '../data/waitlist-schemas';
import { fillGap } from '../use-cases/fill-gap';

type Result = { ok: true } | { ok: false; message: string };

const INVALID = 'Some details are missing or invalid. Please check and try again.';
const GONE = 'That patient or time is no longer available. The list has been refreshed.';

export async function addToWaitlistAction(raw: unknown): Promise<Result> {
  const member = await requireMember();
  const parsed = addEntrySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? INVALID };
  await withRls(getDb(), member.userId, (tx) => addEntry(tx, member.workspaceId, parsed.data));
  revalidatePath('/waiting-list');
  return { ok: true };
}

export async function removeFromWaitlistAction(raw: unknown): Promise<Result> {
  const member = await requireMember();
  const parsed = entrySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: INVALID };
  const closed = await withRls(getDb(), member.userId, (tx) =>
    closeEntry(tx, member.workspaceId, parsed.data.entryId, 'removed'),
  );
  revalidatePath('/waiting-list');
  return closed ? { ok: true } : { ok: false, message: GONE };
}

export async function fillGapAction(raw: unknown): Promise<Result> {
  const member = await requireMember();
  const parsed = fillGapSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: INVALID };
  const { entryId, gapBookingId, idempotencyKey } = parsed.data;
  const ws = member.workspaceId;
  const [{ timeZone }, found] = await Promise.all([
    getWorkspaceSummary(member),
    withRls(getDb(), member.userId, async (tx) => {
      const [entry, gaps] = await Promise.all([findEntry(tx, ws, entryId), listGaps(tx, ws)]);
      return { entry, gap: gaps.find((gap) => gap.bookingId === gapBookingId) };
    }),
  ]);
  const { entry, gap } = found;
  if (!entry || !gap) return { ok: false, message: GONE };
  const result = await fillGap({
    book: () =>
      createBookingAction({
        ...entry,
        staffId: gap.staffId,
        date: localDate(gap.startsAt, timeZone),
        time: clockTime(minuteOfDay(gap.startsAt, timeZone)),
        idempotencyKey,
      }),
    markBooked: () =>
      withRls(getDb(), member.userId, (tx) => closeEntry(tx, ws, entryId, 'booked')),
  });
  revalidatePath('/waiting-list');
  return result;
}
