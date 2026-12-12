import { revalidatePath } from 'next/cache';
import type { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

import type { BookingRepo, BookingResult } from '../data/booking-repo';
import { createBookingRepo } from '../data/drizzle-booking-repo';

export type BookingActionResult = { ok: true } | { ok: false; message: string };

type Failure = Extract<BookingResult, { ok: false }>['reason'];

const MESSAGES: Record<Failure, string> = {
  not_found: 'That appointment, patient or clinician could not be found. Refresh and try again.',
  in_past: 'That time has already passed. Choose a later time.',
  outside_hours:
    "That time is outside the clinician's working hours. Choose one of the times shown.",
  clash: 'That time overlaps another appointment. Choose a different slot.',
  not_changeable: "Completed, missed or cancelled appointments can't be changed.",
  in_progress: 'This appointment is already being saved. Please wait a moment.',
  not_started: 'You can record attendance once the appointment has started.',
};

export const INVALID_INPUT = 'Some details are missing or invalid. Please check and try again.';

type Context<T> = { repo: BookingRepo; input: T; timeZone: string; now: Date };

/** The shared shape of every booking action: member check, validation, use case, friendly result. */
export async function runBookingAction<S extends z.ZodType>(
  schema: S,
  raw: unknown,
  run: (context: Context<z.infer<S>>) => Promise<BookingResult>,
): Promise<BookingActionResult> {
  const member = await requireMember();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: INVALID_INPUT };

  const { timeZone } = await getWorkspaceSummary(member);
  const result = await withRls(getDb(), member.userId, (tx) =>
    run({
      repo: createBookingRepo(tx, member.workspaceId),
      input: parsed.data,
      timeZone,
      now: new Date(),
    }),
  );
  if (!result.ok) return { ok: false, message: MESSAGES[result.reason] };

  revalidatePath('/schedule');
  revalidatePath('/dashboard');
  return { ok: true };
}
