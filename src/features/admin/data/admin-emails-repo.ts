import { eq } from 'drizzle-orm';
import { authUsers } from 'drizzle-orm/supabase';

import type { Db } from '@/shared/lib/db/client';
import { platformAdmins } from '@/shared/lib/db/schema';

/** Where to tell the platform admins about a new request. System work: no user is signed in. */
export async function listAdminEmails(db: Db): Promise<string[]> {
  const rows = await db
    .select({ email: authUsers.email })
    .from(platformAdmins)
    .innerJoin(authUsers, eq(authUsers.id, platformAdmins.userId));
  return rows.flatMap((row) => (row.email ? [row.email] : []));
}
