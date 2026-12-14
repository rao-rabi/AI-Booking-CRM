// Makes an existing account a Adnexium Dental CRM platform admin, who approves new practices.
// Usage: pnpm admin:grant someone@example.com
import { existsSync } from 'node:fs';

import { sql } from 'drizzle-orm';
import { z } from 'zod';

import { createDb } from '@/shared/lib/db/client';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');

const { DATABASE_URL } = z.object({ DATABASE_URL: z.url() }).parse(process.env);
const email = z.email().parse(process.argv[2]?.toLowerCase());

const db = createDb(DATABASE_URL);
try {
  const granted = await db.execute(sql`
    insert into public.platform_admins (user_id)
    select id from auth.users where lower(email) = ${email}
    on conflict do nothing
    returning user_id`);
  const known = await db.execute(sql`select 1 from auth.users where lower(email) = ${email}`);
  if (known.length === 0) throw new Error(`No account with the email ${email}. Sign up first.`);
  process.stdout.write(
    granted.length > 0 ? `${email} is now a platform admin.\n` : `${email} was already an admin.\n`,
  );
} finally {
  await db.$client.end();
}
