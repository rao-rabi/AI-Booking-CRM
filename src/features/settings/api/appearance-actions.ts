'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { saveAccent } from '../data/accent-repo';
import { accentSchema, DENSITY_COOKIE, preferencesSchema, THEME_COOKIE } from '../data/appearance';
import { changeAccent, type ChangeAccentResult } from '../use-cases/change-accent';

export type SettingsResult = { ok: true } | { ok: false; message: string };

const INVALID = 'That option is not available. Refresh the page and try again.';
const ONE_YEAR = 60 * 60 * 24 * 365;

const ACCENT_MESSAGES: Record<Exclude<ChangeAccentResult, 'saved'>, string> = {
  not_owner: 'Only the practice owner can change the accent colour.',
  not_saved: 'The accent colour could not be saved. Please try again.',
};

/** Saves light or dark and density for this person, in this browser. */
export async function savePreferencesAction(raw: unknown): Promise<SettingsResult> {
  await requireMember();
  const parsed = preferencesSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: INVALID };

  const jar = await cookies();
  const options = {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: ONE_YEAR,
    path: '/',
  } as const;
  jar.set(THEME_COOKIE, parsed.data.theme, options);
  jar.set(DENSITY_COOKIE, parsed.data.density, options);
  revalidatePath('/', 'layout');
  return { ok: true };
}

/** Saves the practice's accent colour for everyone in it. Owners only. */
export async function saveAccentAction(raw: unknown): Promise<SettingsResult> {
  const member = await requireMember();
  const parsed = accentSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: INVALID };

  const result = await changeAccent(
    {
      save: (workspaceId, accent) =>
        withRls(getDb(), member.userId, (tx) => saveAccent(tx, workspaceId, accent)),
    },
    member,
    parsed.data.accent,
  );
  if (result !== 'saved') return { ok: false, message: ACCENT_MESSAGES[result] };
  revalidatePath('/', 'layout');
  return { ok: true };
}
