import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { bookings, workspaces } from '@/shared/lib/db/schema';
import { addMember, at, createPractice, type Practice } from '@/shared/lib/db/testing/fixtures';
import { testDb } from '@/shared/lib/db/testing/test-db';

import { createBooking } from '../use-cases/create-booking';
import { createBookingRepo } from './drizzle-booking-repo';

// These tests commit real rows (concurrency needs separate connections), then clean up.
const NOW = new Date('2026-06-01T06:00:00Z');
let practice: Practice;
let userId: string;
let outsiderId: string;

beforeAll(async () => {
  await testDb.transaction(async (tx) => {
    practice = await createPractice(tx, 'Booking repo test');
    userId = await addMember(tx, practice.workspaceId);
    const other = await createPractice(tx, 'Someone else');
    outsiderId = await addMember(tx, other.workspaceId);
  });
});

afterAll(async () => {
  await testDb
    .delete(workspaces)
    .where(sql`${workspaces.name} in ('Booking repo test', 'Someone else')`);
  await testDb.execute(sql`delete from auth.users where id in (${userId}, ${outsiderId})`);
});

const book = (time: string, asUser = userId, key: string = crypto.randomUUID()) =>
  withRls(testDb, asUser, (tx) =>
    createBooking(
      createBookingRepo(tx, practice.workspaceId),
      { ...practice, startsAt: new Date(`2026-06-01T${time}:00Z`), idempotencyKey: key },
      NOW,
    ),
  );

describe('booking through the database', () => {
  test('two simultaneous requests for one slot: exactly one wins', async () => {
    const results = await Promise.all([book('09:00'), book('09:00'), book('09:00')]);

    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.filter((r) => !r.ok)).toEqual([
      { ok: false, reason: 'clash' },
      { ok: false, reason: 'clash' },
    ]);
  });

  test('a repeated request returns the same booking instead of a second one', async () => {
    const key = crypto.randomUUID();
    const first = await book('10:00', userId, key);

    expect(await book('10:00', userId, key)).toEqual(first);
    const atTen = await testDb
      .select()
      .from(bookings)
      .where(eq(bookings.startsAt, new Date('2026-06-01T10:00:00Z')));
    expect(atTen).toHaveLength(1);
  });

  test('an unconfirmed booking older than 15 minutes stops holding its slot', async () => {
    const stale = new Date(NOW.getTime() - 20 * 60_000);
    const [held] = await testDb
      .insert(bookings)
      .values({ ...at(practice, '11:00', '11:30'), status: 'pending', createdAt: stale })
      .returning();

    expect((await book('11:00')).ok).toBe(true);
    const [after] = await testDb.select().from(bookings).where(eq(bookings.id, held!.id));
    expect(after?.status).toBe('cancelled');
  });

  test('row level security refuses a member of another practice', async () => {
    await expect(book('12:00', outsiderId)).rejects.toMatchObject({ cause: { code: '42501' } });
    const atNoon = await testDb
      .select()
      .from(bookings)
      .where(eq(bookings.startsAt, new Date('2026-06-01T12:00:00Z')));
    expect(atNoon).toEqual([]);
  });
});
