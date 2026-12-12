import { redirect } from 'next/navigation';
import { cache } from 'react';

import { createSupabaseServerClient } from '../supabase/server';
import { findMembership, type SignedInMember } from './membership';

/**
 * The first line of every server action and protected page.
 * getClaims() verifies the session token instead of trusting the cookie.
 */
export const requireMember = cache(async (): Promise<SignedInMember> => {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;
  const email = data?.claims.email ?? '';
  if (!userId) redirect('/sign-in');

  const member = await findMembership(userId);
  if (!member) redirect('/sign-in?error=no-workspace');
  return { ...member, email };
});
