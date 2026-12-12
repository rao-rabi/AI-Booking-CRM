import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { bookings, customers, messages, staff, workspaces } from '@/shared/lib/db/schema';
import { testDb } from '@/shared/lib/db/testing/test-db';

import { DEMO_WORKSPACE_ID } from '../data/practice';
import { resetDemo } from './reset-demo';

const ownerId = crypto.randomUUID();
const NOW = new Date('2026-06-03T11:00:00Z');

beforeAll(async () => {
  await testDb.execute(
    sql`insert into auth.users (id, email) values (${ownerId}, ${`${ownerId}@example.com`})`,
  );
});

afterAll(async () => {
  await testDb.delete(workspaces).where(eq(workspaces.id, DEMO_WORKSPACE_ID));
  await testDb.execute(sql`delete from auth.users where id = ${ownerId}`);
});

const count = async (table: typeof bookings | typeof customers | typeof staff | typeof messages) =>
  (await testDb.select().from(table).where(eq(table.workspaceId, DEMO_WORKSPACE_ID))).length;

test('builds the demo practice, and rebuilding it gives the same practice', async () => {
  const first = await resetDemo(testDb, ownerId, NOW);
  await testDb.update(customers).set({ name: 'Changed by a visitor' });
  const second = await resetDemo(testDb, ownerId, NOW);

  expect(second).toEqual(first);
  expect(await count(bookings)).toBe(first.bookings);
  expect(await count(customers)).toBe(40);
  expect(await count(staff)).toBe(3);
  expect(await count(messages)).toBe(6);
  const renamed = await testDb
    .select()
    .from(customers)
    .where(eq(customers.name, 'Changed by a visitor'));
  expect(renamed).toEqual([]);
});

test('the demo owner can see the practice through row level security', async () => {
  await resetDemo(testDb, ownerId, NOW);

  const visible = await withRls(testDb, ownerId, (tx) => tx.select().from(bookings));
  expect(visible.length).toBeGreaterThanOrEqual(35);
});
