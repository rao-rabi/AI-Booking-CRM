import { eq, sql } from 'drizzle-orm';
import { authUsers } from 'drizzle-orm/supabase';

import type { Db } from '@/shared/lib/db/client';

/** Whether anyone has signed up with this email. System work: nobody is signed in. */
export async function accountExists(db: Db, email: string): Promise<boolean> {
  const [row] = await db
    .select({ id: authUsers.id })
    .from(authUsers)
    .where(eq(sql`lower(${authUsers.email})`, email.toLowerCase()))
    .limit(1);
  return row !== undefined;
}
