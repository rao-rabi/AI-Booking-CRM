import { redirect } from 'next/navigation';
import { cache } from 'react';

import { createSupabaseServerClient } from '../supabase/server';
import { findMembership, type SignedInMember } from './membership';

/**
 * The verified user behind this request, or null. Never redirects, so pages that
 * anyone may see (such as the root layout) can ask too.
 * getClaims() verifies the session token instead of trusting the cookie.
 */
export const getSessionUser = cache(async (): Promise<{ userId: string; email: string } | null> => {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;
  return userId ? { userId, email: data.claims.email ?? '' } : null;
});

/** The first line of every server action and protected page. */
export const requireMember = cache(async (): Promise<SignedInMember> => {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  const member = await findMembership(user.userId);
  // Signed in without a practice: their request is still waiting, or there is none.
  if (!member) redirect('/pending');
  return { ...member, email: user.email };
});
