import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { bookings, waitlistEntries } from '@/shared/lib/db/schema';
import { addMember, createPractice, type Practice } from '@/shared/lib/db/testing/fixtures';
import { inRollback, type Tx } from '@/shared/lib/db/testing/test-db';

import { listGaps } from './gaps-repo';
import { listEntries } from './waitlist-repo';

const HOUR = 3_600_000;
const slot = (hoursAhead: number) => {
  const startsAt = new Date(Math.ceil(Date.now() / HOUR) * HOUR + hoursAhead * HOUR);
  return { startsAt, endsAt: new Date(startsAt.getTime() + 30 * 60_000) };
};
const book = (tx: Tx, p: Practice, hoursAhead: number, status: 'cancelled' | 'confirmed') =>
  tx.insert(bookings).values({ ...p, ...slot(hoursAhead), status });

describe('freed slots', () => {
  test('a cancelled slot still free is a gap; one rebooked since is not', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Gaps');
      await book(tx, p, 24, 'cancelled');
      await book(tx, p, 48, 'cancelled');
      await book(tx, p, 48, 'confirmed');
      await book(tx, p, 24 * 20, 'cancelled');
      const gaps = await listGaps(tx, p.workspaceId);
      expect(gaps.map((g) => g.startsAt)).toEqual([slot(24).startsAt]);
    });
  });

  test("a practice never sees another practice's waiting list", async () => {
    await inRollback(async (tx) => {
      const ours = await createPractice(tx, 'Ours');
      const theirs = await createPractice(tx, 'Theirs');
      await tx.insert(waitlistEntries).values({
        workspaceId: ours.workspaceId,
        customerId: ours.customerId,
        serviceId: ours.serviceId,
      });
      expect(await listEntries(tx, ours.workspaceId)).toHaveLength(1);
      // Last: the role set by withRls lasts for the rest of the test transaction.
      const outsider = await addMember(tx, theirs.workspaceId);
      const seen = await withRls(tx, outsider, (rls) => listEntries(rls, ours.workspaceId));
      expect(seen).toEqual([]);
    });
  });
});
