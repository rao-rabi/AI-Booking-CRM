import { describe, expect, test } from 'vitest';

import { bookings, customers } from '@/shared/lib/db/schema';
import { createPractice, type Practice } from '@/shared/lib/db/testing/fixtures';
import { inRollback, type Tx } from '@/shared/lib/db/testing/test-db';

import { listRecalls } from './recall-repo';

const DAY = 86_400_000;
let hour = 0;

async function seen(tx: Tx, p: Practice, name: string, daysAgo: number, months?: number) {
  const [patient] = await tx
    .insert(customers)
    .values({
      workspaceId: p.workspaceId,
      name,
      email: `${name}@example.com`,
      recallMonths: months,
    })
    .returning();
  hour += 1;
  const startsAt = new Date(Date.now() - daysAgo * DAY + hour * 3_600_000);
  const endsAt = new Date(startsAt.getTime() + 30 * 60_000);
  await tx
    .insert(bookings)
    .values({ ...p, customerId: patient!.id, startsAt, endsAt, status: 'completed' });
  return patient!.id;
}

describe('recall list', () => {
  test('lists the overdue and soon due, soonest first, and leaves out the rest', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Recalls');
      await seen(tx, p, 'Soon', 160);
      await seen(tx, p, 'Late', 250);
      await seen(tx, p, 'Recent', 20);
      await seen(tx, p, 'Yearly', 250, 12);
      const rows = await listRecalls(tx, p.workspaceId);
      expect(rows.map((r) => r.name)).toEqual(['Late', 'Soon']);
      expect(rows[0]!.recallDue.getTime()).toBeLessThan(Date.now());
    });
  });

  test('a patient with an appointment booked is not chased', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Booked');
      const id = await seen(tx, p, 'Booked', 250);
      const startsAt = new Date(Date.now() + 7 * DAY);
      await tx.insert(bookings).values({
        ...p,
        customerId: id,
        startsAt,
        endsAt: new Date(startsAt.getTime() + 30 * 60_000),
        status: 'confirmed',
      });
      expect(await listRecalls(tx, p.workspaceId)).toEqual([]);
    });
  });
});
