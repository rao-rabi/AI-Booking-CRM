'use server';

import { revalidatePath } from 'next/cache';

import type { Tx } from '@/shared/lib/db/client';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';
import { hoursFromForm, WEEKDAY_NAMES } from '@/shared/lib/time/weekly-hours';

import { practiceDetailsSchema } from '../data/practice-details';
import { saveOpeningHours, savePracticeDetails } from '../data/practice-details-repo';
import { updatePractice, type UpdateResult } from '../use-cases/update-practice';

export type SettingsResult = { ok: true } | { ok: false; message: string };

const MESSAGES: Record<Exclude<UpdateResult, 'saved'>, string> = {
  not_owner: 'Only the practice owner can change this.',
  not_found: 'Your practice could not be found. Refresh the page and try again.',
  address_taken: 'Another practice already uses that booking address. Try a different one.',
};

async function apply(
  save: (tx: Tx, workspaceId: string) => Promise<boolean>,
): Promise<SettingsResult> {
  const member = await requireMember();
  const result = await updatePractice(member, () =>
    withRls(getDb(), member.userId, (tx) => save(tx, member.workspaceId)),
  );
  if (result !== 'saved') return { ok: false, message: MESSAGES[result] };
  // The practice name shows in the sidebar on every page.
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function savePracticeDetailsAction(
  raw: Record<string, unknown>,
): Promise<SettingsResult> {
  const parsed = practiceDetailsSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  return apply((tx, ws) => savePracticeDetails(tx, ws, parsed.data));
}

export async function saveOpeningHoursAction(
  raw: Record<string, unknown>,
): Promise<SettingsResult> {
  const hours = hoursFromForm(raw);
  if (!hours.ok) {
    return {
      ok: false,
      message: `Check ${WEEKDAY_NAMES[hours.day]}: closing must come after opening, or leave both blank for closed.`,
    };
  }
  return apply((tx, ws) => saveOpeningHours(tx, ws, hours.hours));
}
