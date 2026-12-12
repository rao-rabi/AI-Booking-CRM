import { eq, sql } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';

import { withRls } from './rls';
import { bookings, customers, securityEvents, workspaces } from './schema';
import { addMember, at, createPractice } from './testing/fixtures';
import { errorCode, inRollback, type Tx } from './testing/test-db';

const DENIED = '42501';

/** Two practices, each with a member and a booking. */
async function twoPractices(tx: Tx) {
  const ours = await createPractice(tx, 'Ours');
  const theirs = await createPractice(tx, 'Theirs');
  await tx.insert(bookings).values([at(ours, '10:00', '10:30'), at(theirs, '10:00', '10:30')]);
  await tx.insert(securityEvents).values({ type: 'rate_limited', workspaceId: ours.workspaceId });
  return { ours, theirs, userId: await addMember(tx, ours.workspaceId) };
}

describe('tenant isolation (row level security)', () => {
  test('a member sees only their own workspace', () =>
    inRollback(async (tx) => {
      const { ours, userId } = await twoPractices(tx);

      const seen = await withRls(tx, userId, async (rls) => ({
        workspaces: await rls.select({ id: workspaces.id }).from(workspaces),
        bookings: await rls.select({ workspaceId: bookings.workspaceId }).from(bookings),
        customers: await rls.select({ workspaceId: customers.workspaceId }).from(customers),
      }));

      expect(seen.workspaces).toEqual([{ id: ours.workspaceId }]);
      expect(seen.bookings).toEqual([{ workspaceId: ours.workspaceId }]);
      expect(seen.customers).toEqual([{ workspaceId: ours.workspaceId }]);
    }));

  test('a member cannot add records to another workspace', () =>
    inRollback(async (tx) => {
      const { theirs, userId } = await twoPractices(tx);
      const intruder = { workspaceId: theirs.workspaceId, name: 'Planted' };

      const code = await withRls(tx, userId, (rls) =>
        errorCode(rls, (sp) => sp.insert(customers).values(intruder)),
      );
      expect(code).toBe(DENIED);
    }));

  test("a member cannot change or delete another workspace's bookings", () =>
    inRollback(async (tx) => {
      const { theirs, userId } = await twoPractices(tx);
      const theirBooking = eq(bookings.workspaceId, theirs.workspaceId);

      const touched = await withRls(tx, userId, async (rls) => [
        ...(await rls
          .update(bookings)
          .set({ status: 'cancelled' })
          .where(theirBooking)
          .returning()),
        ...(await rls.delete(bookings).where(theirBooking).returning()),
      ]);
      expect(touched).toEqual([]);
    }));

  test('members cannot read the security log or empty a table', () =>
    inRollback(async (tx) => {
      const { userId } = await twoPractices(tx);

      const codes = await withRls(tx, userId, async (rls) => [
        await errorCode(rls, (sp) => sp.select().from(securityEvents)),
        await errorCode(rls, (sp) => sp.execute(sql`truncate public.bookings`)),
      ]);
      expect(codes).toEqual([DENIED, DENIED]);
    }));

  test('a user with no membership sees nothing', () =>
    inRollback(async (tx) => {
      await twoPractices(tx);
      const outsider = crypto.randomUUID();

      const rows = await withRls(tx, outsider, (rls) => rls.select().from(bookings));
      expect(rows).toEqual([]);
    }));

  test('signed-out visitors are refused outright', () =>
    inRollback(async (tx) => {
      await twoPractices(tx);

      const code = await errorCode(tx, async (sp) => {
        await sp.execute(sql`set local role anon`);
        return sp.select().from(customers);
      });
      expect(code).toBe(DENIED);
    }));
});
