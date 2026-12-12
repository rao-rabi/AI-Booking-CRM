import { cookies } from 'next/headers';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { findMembership } from '@/shared/lib/security/membership';
import { getSessionUser } from '@/shared/lib/security/require-member';

import { loadAccent } from '../data/accent-repo';
import {
  DENSITY_COOKIE,
  parsePreferences,
  THEME_COOKIE,
  type Accent,
  type Appearance,
} from '../data/appearance';

async function practiceAccent(): Promise<Accent> {
  const user = await getSessionUser();
  const member = user ? await findMembership(user.userId) : null;
  if (!member) return 'teal';
  return withRls(getDb(), member.userId, (tx) => loadAccent(tx, member.workspaceId));
}

/** How the page should look for this request: the person's choices and their practice's accent. */
export async function readAppearance(): Promise<Appearance> {
  const [jar, accent] = await Promise.all([cookies(), practiceAccent()]);
  return {
    ...parsePreferences(jar.get(THEME_COOKIE)?.value, jar.get(DENSITY_COOKIE)?.value),
    accent,
  };
}
