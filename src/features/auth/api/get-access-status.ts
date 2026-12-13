import { redirect } from 'next/navigation';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { findMembership } from '@/shared/lib/security/membership';
import { getSessionUser } from '@/shared/lib/security/require-member';

import { findOwnRequest } from '../data/access-request-repo';

/**
 * Where a signed-in person stands: members go straight to the app, everyone else sees
 * their request (or null when there is none, such as an account made outside the form).
 */
export async function getAccessStatus() {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');
  if (await findMembership(user.userId)) redirect('/dashboard');
  const request = await withRls(getDb(), user.userId, (tx) => findOwnRequest(tx, user.userId));
  return { email: user.email, request };
}
