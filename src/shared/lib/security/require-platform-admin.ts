import { eq } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';

import { getDb } from '../db/db';
import { withRls } from '../db/rls';
import { platformAdmins } from '../db/schema';
import { getSessionUser } from './require-member';

/**
 * The first line of every admin page and action. Anyone else gets "not found", so the
 * admin area doesn't even admit to existing.
 */
export const requirePlatformAdmin = cache(async (): Promise<{ userId: string; email: string }> => {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');
  const rows = await withRls(getDb(), user.userId, (tx) =>
    tx
      .select({ userId: platformAdmins.userId })
      .from(platformAdmins)
      .where(eq(platformAdmins.userId, user.userId)),
  );
  if (rows.length === 0) notFound();
  return user;
});
