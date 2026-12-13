'use server';

import { revalidatePath } from 'next/cache';
import type { z } from 'zod';

import type { Tx } from '@/shared/lib/db/client';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadTeam, saveClinician, saveNhsCharges, saveService } from '../data/practice-repo';
import { clinicianSchema, nhsChargesSchema, serviceSchema } from '../data/practice-schemas';
import { hoursFromForm, WEEKDAY_NAMES } from '@/shared/lib/time/weekly-hours';
import { managePractice, nextColour } from '../use-cases/manage-practice';

export type PracticeResult = { ok: true } | { ok: false; message: string };

// The clinician colours checked for contrast and colour-blind separation (see demo data).
const CLINICIAN_COLOURS = ['#257de0', '#f47230', '#00b894'] as const;

const MESSAGES = {
  not_owner: 'Only the practice owner can change this.',
  not_found: 'That entry could not be found. Refresh the page and try again.',
  invalid: 'Some details are missing or invalid. Please check and try again.',
};

async function run<S extends z.ZodType>(
  schema: S,
  raw: Record<string, unknown>,
  change: (tx: Tx, workspaceId: string, input: z.infer<S>) => Promise<boolean>,
): Promise<PracticeResult> {
  const member = await requireMember();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const custom = parsed.error.issues.find((i) => i.code === 'custom' || i.code === 'too_small');
    return { ok: false, message: custom?.message ?? MESSAGES.invalid };
  }
  const result = await managePractice(member, () =>
    withRls(getDb(), member.userId, (tx) => change(tx, member.workspaceId, parsed.data)),
  );
  if (result !== 'saved') return { ok: false, message: MESSAGES[result] };
  for (const path of ['/team', '/services', '/schedule']) revalidatePath(path);
  return { ok: true };
}

export async function saveClinicianAction(raw: Record<string, unknown>) {
  const hours = hoursFromForm(raw);
  if (!hours.ok) {
    return {
      ok: false as const,
      message: `Check the hours for ${WEEKDAY_NAMES[hours.day]}: closing must be after opening.`,
    };
  }
  return run(clinicianSchema, raw, async (tx, workspaceId, input) => {
    const team = await loadTeam(tx, workspaceId);
    const current = team.find((c) => c.id === input.id);
    const colour =
      current?.colour ??
      nextColour(
        CLINICIAN_COLOURS,
        team.map((c) => c.colour),
      );
    return saveClinician(tx, workspaceId, { ...input, colour, workingHours: hours.hours });
  });
}

export async function saveServiceAction(raw: Record<string, unknown>) {
  return run(serviceSchema, raw, (tx, workspaceId, { price, ...service }) =>
    saveService(tx, workspaceId, { ...service, pricePence: price }),
  );
}

export async function saveNhsChargesAction(raw: Record<string, unknown>) {
  return run(nhsChargesSchema, raw, (tx, workspaceId, charges) =>
    saveNhsCharges(tx, workspaceId, charges),
  );
}
