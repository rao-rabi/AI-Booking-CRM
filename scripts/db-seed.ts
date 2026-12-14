// Creates the demo sign-in if needed, then rebuilds the demo practice.
// Used by `pnpm db:seed` locally and by the nightly demo reset.
import { existsSync, readFileSync } from 'node:fs';

import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { resetDemo, STAFF_PHOTO_FILES } from '@/features/demo';
import { createDb } from '@/shared/lib/db/client';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');

const env = z
  .object({
    DATABASE_URL: z.url(),
    NEXT_PUBLIC_SUPABASE_URL: z.url(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
    DEMO_EMAIL: z.email(),
    DEMO_PASSWORD: z.string().min(12, 'DEMO_PASSWORD must be at least 12 characters'),
  })
  .parse(process.env);

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

async function demoUserId(): Promise<string> {
  const created = await admin.auth.admin.createUser({
    email: env.DEMO_EMAIL,
    password: env.DEMO_PASSWORD,
    email_confirm: true,
  });
  if (created.data.user) return created.data.user.id;
  if (created.error?.code !== 'email_exists') throw created.error;

  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  const existing = data.users.find((user) => user.email === env.DEMO_EMAIL.toLowerCase());
  if (!existing) throw new Error('Demo user exists but could not be found.');
  // Keep the password in step with the environment, so a rotated secret takes effect.
  const updated = await admin.auth.admin.updateUserById(existing.id, {
    password: env.DEMO_PASSWORD,
  });
  if (updated.error) throw updated.error;
  return existing.id;
}

const db = createDb(env.DATABASE_URL);
try {
  const photos = STAFF_PHOTO_FILES.map(({ staffId, file }) => ({
    staffId,
    bytes: readFileSync(`public/images/team/${file}`),
  }));
  const result = await resetDemo(db, await demoUserId(), new Date(), photos);
  process.stdout.write(`Demo practice rebuilt with ${result.bookings} bookings.\n`);
} finally {
  await db.$client.end();
}
