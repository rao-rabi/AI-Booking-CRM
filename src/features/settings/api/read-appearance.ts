import * as Sentry from '@sentry/nextjs';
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

async function loadPracticeAccent(): Promise<Accent> {
  const user = await getSessionUser();
  const member = user ? await findMembership(user.userId) : null;
  if (!member) return 'teal';
  return withRls(getDb(), member.userId, (tx) => loadAccent(tx, member.workspaceId));
}

// Every page, sign-in and public booking included, asks for this. A colour must never take
// a page down, so a database fault falls back to the default and is reported instead.
async function practiceAccent(): Promise<Accent> {
  try {
    return await loadPracticeAccent();
  } catch (error) {
    Sentry.captureException(error);
    return 'teal';
  }
}

/** How the page should look for this request: the person's choices and their practice's accent. */
export async function readAppearance(): Promise<Appearance> {
  const [jar, accent] = await Promise.all([cookies(), practiceAccent()]);
  return {
    ...parsePreferences(jar.get(THEME_COOKIE)?.value, jar.get(DENSITY_COOKIE)?.value),
    accent,
  };
}
