'use server';

import { revalidatePath } from 'next/cache';

import { demoCredentials } from '@/features/demo';
import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { getAttemptCounter } from '@/shared/lib/security/attempt-counter';
import { requireMember } from '@/shared/lib/security/require-member';
import { createSupabaseServerClient } from '@/shared/lib/supabase/server';

import { passwordChangeSchema, profileSchema } from '../data/profile';
import { saveProfile } from '../data/profile-repo';
import {
  changePassword,
  PASSWORD_CHECK_LIMIT,
  type PasswordChange,
} from '../use-cases/change-password';
import type { SettingsResult } from './practice-settings-actions';

const PASSWORD_MESSAGES: Record<Exclude<PasswordChange, 'changed'>, string> = {
  demo: 'The demo account’s password can’t be changed, so it keeps working for everyone.',
  too_many: 'Too many tries. Wait 15 minutes, then try again.',
  wrong_password: 'Your current password isn’t right. Please check it and try again.',
  failed: 'Your password couldn’t be changed just now. Please try again.',
};

export async function saveProfileAction(raw: Record<string, unknown>): Promise<SettingsResult> {
  const member = await requireMember();
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  const saved = await withRls(getDb(), member.userId, (tx) =>
    saveProfile(tx, member.workspaceId, member.userId, parsed.data),
  );
  if (!saved)
    return { ok: false, message: 'Your profile could not be saved. Refresh and try again.' };
  // Your name shows in the top bar on every page.
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function changePasswordAction(raw: Record<string, unknown>): Promise<SettingsResult> {
  const member = await requireMember();
  const parsed = passwordChangeSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  const { currentPassword, newPassword } = parsed.data;
  const supabase = await createSupabaseServerClient();
  const result = await changePassword({
    isDemo: demoCredentials()?.email.toLowerCase() === member.email.toLowerCase(),
    countAttempt: () =>
      getAttemptCounter().increment(
        `password-change:user:${member.userId}`,
        PASSWORD_CHECK_LIMIT.windowSeconds,
      ),
    verifyCurrent: async () =>
      !(await supabase.auth.signInWithPassword({ email: member.email, password: currentPassword }))
        .error,
    setNew: async () => !(await supabase.auth.updateUser({ password: newPassword })).error,
  });
  return result === 'changed' ? { ok: true } : { ok: false, message: PASSWORD_MESSAGES[result] };
}
