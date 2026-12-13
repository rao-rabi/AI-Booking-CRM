'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';

import { notifyNewRequest } from '@/features/admin';

import { getDb } from '@/shared/lib/db/db';
import { serverEnv } from '@/shared/lib/env';
import { getAttemptCounter } from '@/shared/lib/security/attempt-counter';
import { getClientIp } from '@/shared/lib/security/client-ip';
import { hashIdentifier } from '@/shared/lib/security/hash';
import { logSecurityEvent } from '@/shared/lib/security/security-events';
import { verifyTurnstile } from '@/shared/lib/security/turnstile';
import { createSupabaseServerClient } from '@/shared/lib/supabase/server';
import { appUrl } from '@/shared/lib/url/app-url';

import { insertAccessRequest } from '../data/access-request-repo';
import { signUpSchema, type SignUpState } from '../data/sign-up-schema';
import { signUp, type NewAccount } from '../use-cases/sign-up';

const MESSAGES = {
  bot: 'We couldn’t check you’re not a robot. Please try again.',
  limited: 'Too many sign-ups from here. Please try again later.',
  weak: 'That password is too easy to guess. Please choose another.',
  failed: 'Something went wrong on our side. Please try again in a minute.',
} as const;

/** The sign-up form. Every rule lives in signUp; this wires it to Supabase and the database. */
export async function signUpAction(_state: SignUpState, form: FormData): Promise<SignUpState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(form));
  const values = {
    fullName: String(form.get('fullName') ?? '').slice(0, 80),
    practiceName: String(form.get('practiceName') ?? '').slice(0, 100),
    email: String(form.get('email') ?? '').slice(0, 254),
  };
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, values };
  const data = parsed.data;

  const salt = serverEnv().IP_HASH_SALT;
  const ip = getClientIp(await headers());
  const supabase = await createSupabaseServerClient();
  const createAccount = async (email: string, password: string) => {
    const { data: created, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${appUrl()}/auth/confirm` },
    });
    if (error?.code === 'user_already_exists' || error?.code === 'email_exists') return 'exists';
    if (error?.code === 'weak_password') return 'weak';
    if (error || !created.user) throw error ?? new Error('Sign-up returned no user.');
    // With email confirmation on, an address already in use comes back with no identities.
    if (created.user.identities?.length === 0) return 'exists';
    return { userId: created.user.id, signedIn: created.session !== null } satisfies NewAccount;
  };

  let result;
  try {
    result = await signUp(
      {
        ...data,
        honeypot: data.website,
        ipHash: hashIdentifier(ip, salt),
        emailHash: hashIdentifier(data.email, salt),
      },
      {
        counter: getAttemptCounter(),
        passesBotCheck: () => verifyTurnstile(data.turnstileToken, ip),
        createAccount,
        saveRequest: async (request) => {
          await insertAccessRequest(getDb(), request);
          after(() => notifyNewRequest(request));
        },
        logEvent: logSecurityEvent,
      },
    );
  } catch {
    return { error: MESSAGES.failed, values };
  }
  if (!result.ok) return { error: MESSAGES[result.reason], values };
  if (result.next === 'pending') redirect('/pending');
  return { sent: true, values };
}
