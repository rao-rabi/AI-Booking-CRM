'use server';

import { PRODUCT_NAME } from '@/shared/lib/brand';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { serverEnv } from '@/shared/lib/env';
import { getAttemptCounter } from '@/shared/lib/security/attempt-counter';
import { getClientIp } from '@/shared/lib/security/client-ip';
import { hashIdentifier } from '@/shared/lib/security/hash';
import { findMembership } from '@/shared/lib/security/membership';
import { getSessionUser } from '@/shared/lib/security/require-member';
import { logSecurityEvent } from '@/shared/lib/security/security-events';
import { createSupabaseAdminClient } from '@/shared/lib/supabase/admin';
import { createSupabaseServerClient } from '@/shared/lib/supabase/server';

import { joinPractice } from '../data/invite-repo';
import { newPasswordSchema } from '../data/sign-up-schema';
import { acceptInvite } from '../use-cases/accept-invite';
import { joinWithNewAccount } from '../use-cases/join-with-new-account';
import { loadInvite } from './load-invite';

export type JoinState = { error?: string };

const MESSAGES = {
  expired: 'This invite has expired or been used. Ask the practice for a new one.',
  wrong_email: 'This invite is for a different email address.',
  already_member: 'Your account already belongs to a practice.',
  limited: 'Too many accounts made from here. Please try again later.',
  exists: `You already have an ${PRODUCT_NAME} account. Sign in to accept the invite.`,
  weak: 'That password is too easy to guess. Please choose another.',
  unavailable: 'Joining by invite isn’t set up yet. Ask the practice owner.',
} as const;

const join = (j: Parameters<typeof joinPractice>[1]) => joinPractice(getDb(), j, new Date());

/** Signed in as the invited address: join the practice. */
export async function acceptInviteAction(token: unknown): Promise<JoinState> {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');
  const outcome = await acceptInvite(
    {
      invite: await loadInvite(token),
      user,
      hasPractice: (await findMembership(user.userId)) !== null,
      displayName: null,
    },
    { join },
  );
  if (outcome !== 'joined') return { error: MESSAGES[outcome] };
  redirect('/dashboard');
}

const newAccountSchema = z.object({
  fullName: z.string().trim().min(2, { message: 'Enter your full name.' }).max(80),
  password: newPasswordSchema,
});

/** New to the platform: make the account from the invite, join, and sign in. */
export async function joinWithNewAccountAction(_: JoinState, form: FormData): Promise<JoinState> {
  const parsed = newAccountSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const admin = createSupabaseAdminClient();
  if (!admin) return { error: MESSAGES.unavailable };
  const supabase = await createSupabaseServerClient();
  const ip = getClientIp(await headers());

  const outcome = await joinWithNewAccount(
    {
      invite: await loadInvite(form.get('token')),
      ...parsed.data,
      ipHash: hashIdentifier(ip, serverEnv().IP_HASH_SALT),
    },
    {
      counter: getAttemptCounter(),
      logEvent: logSecurityEvent,
      createUser: async (email, password) => {
        const { data, error } = await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
        });
        if (error?.code === 'email_exists') return 'exists';
        if (error?.code === 'weak_password') return 'weak';
        if (error || !data.user) throw error ?? new Error('Creating the account returned no user.');
        return { userId: data.user.id };
      },
      join,
      signIn: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      },
    },
  );
  if (outcome !== 'joined') return { error: MESSAGES[outcome] };
  redirect('/dashboard');
}
