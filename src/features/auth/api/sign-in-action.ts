'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';

import { serverEnv } from '@/shared/lib/env';
import { getAttemptCounter } from '@/shared/lib/security/attempt-counter';
import { getClientIp } from '@/shared/lib/security/client-ip';
import { hashIdentifier } from '@/shared/lib/security/hash';
import { safeRedirectPath } from '@/shared/lib/security/safe-redirect';
import { logSecurityEvent } from '@/shared/lib/security/security-events';
import { createSupabaseServerClient } from '@/shared/lib/supabase/server';

import { signInSchema, type SignInState } from '../data/sign-in-schema';
import { signIn } from '../use-cases/sign-in';
import { alertLocked } from './alert-locked';

const MESSAGES = {
  invalid: 'Wrong email or password.',
  locked: 'Too many sign-in attempts. Please try again later.',
} as const;

export async function signInAction(_state: SignInState, form: FormData): Promise<SignInState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(form));
  const typedEmail = String(form.get('email') ?? '').slice(0, 254);
  if (!parsed.success)
    return { error: 'Enter a valid email and your password.', email: typedEmail };
  const { email, password, next } = parsed.data;

  const salt = serverEnv().IP_HASH_SALT;
  const supabase = await createSupabaseServerClient();
  const result = await signIn(
    {
      email,
      password,
      ipHash: hashIdentifier(getClientIp(await headers()), salt),
      emailHash: hashIdentifier(email, salt),
    },
    {
      counter: getAttemptCounter(),
      logEvent: logSecurityEvent,
      // After the response, so its timing never shows whether the account exists.
      alertLocked: async (lockedEmail) => after(() => alertLocked(lockedEmail)),
      authenticate: async (userEmail, userPassword) => {
        const { error } = await supabase.auth.signInWithPassword({
          email: userEmail,
          password: userPassword,
        });
        if (!error) return 'ok';
        // Only a rejected password counts as a failure; an outage must not lock people out.
        if (error.status === 400) return 'invalid';
        throw error;
      },
    },
  );

  if (!result.ok) return { error: MESSAGES[result.reason], email };
  redirect(safeRedirectPath(next));
}
