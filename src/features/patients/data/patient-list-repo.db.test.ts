import { describe, expect, test } from 'vitest';

import { bookings, customers } from '@/shared/lib/db/schema';
import { createPractice, type Practice } from '@/shared/lib/db/testing/fixtures';
import { inRollback, type Tx } from '@/shared/lib/db/testing/test-db';

import { listPatients, type ListQuery } from './patient-list-repo';
import { loadPatientSummary } from './patient-summary-repo';

const DAY = 86_400_000;
type Status = 'completed' | 'no_show' | 'confirmed';
let hour = 0;

async function addPatient(
  tx: Tx,
  p: Practice,
  name: string,
  visits: [number, Status][],
  recallMonths?: number,
) {
  const [patient] = await tx
    .insert(customers)
    .values({ workspaceId: p.workspaceId, name, email: `${name}@example.com`, recallMonths })
    .returning();
  for (const [daysFromNow, status] of visits) {
    // Whole days plus a fresh hour each time, so no two appointments overlap.
    hour += 1;
    const startsAt = new Date(Date.now() + daysFromNow * DAY + hour * 3_600_000);
    await tx.insert(bookings).values({
      ...p,
      customerId: patient!.id,
      startsAt,
      endsAt: new Date(startsAt.getTime() + 30 * 60_000),
      status,
    });
  }
}

const query = (change: Partial<ListQuery> = {}): ListQuery => ({
  q: '',
  view: 'all',
  sort: 'name',
  dir: 'asc',
  page: 0,
  ...change,
});

describe('patient lists', () => {
  test('recall, booked-in and missed each find the right patients', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Lists');
      await addPatient(tx, p, 'Rita', [[-240, 'completed']]);
      await addPatient(tx, p, 'Ben', [
        [-240, 'completed'],
        [7, 'confirmed'],
      ]);
      await addPatient(tx, p, 'Mia', [
        [-60, 'completed'],
        [-7, 'no_show'],
      ]);
      await addPatient(tx, p, 'Kai', [
        [-30, 'no_show'],
        [-7, 'completed'],
      ]);
      const names = async (view: ListQuery['view']) =>
        (await listPatients(tx, p.workspaceId, query({ view }))).rows.map((r) => r.name);

      expect(await names('recall')).toEqual(['Rita']);
      expect(await names('upcoming')).toEqual(['Ben']);
      // Kai missed one but came in since, so there is nobody to chase.
      expect(await names('missed')).toEqual(['Mia']);
      expect(await names('all')).toEqual(['Ben', 'Kai', 'Mia', 'Rita', 'Sam Test']);

      const summary = await loadPatientSummary(tx, p.workspaceId, 'Europe/London');
      expect(summary.views).toEqual({ all: 5, recall: 1, upcoming: 1, missed: 1, archived: 0 });
    });
  });

  test('the clinician’s recall interval for a patient beats the practice default', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Intervals');
      await addPatient(tx, p, 'Gum care', [[-120, 'completed']], 3);
      await addPatient(tx, p, 'Healthy', [[-240, 'completed']], 12);
      await addPatient(tx, p, 'Default', [[-120, 'completed']]);
      const due = await listPatients(tx, p.workspaceId, query({ view: 'recall' }));
      expect(due.rows.map((r) => r.name)).toEqual(['Gum care']);
    });
  });

  test('sorting by last visit puts patients never seen at the end, either way round', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Sorting');
      await addPatient(tx, p, 'Old', [[-90, 'completed']]);
      await addPatient(tx, p, 'Recent', [[-3, 'completed']]);
      const order = async (dir: ListQuery['dir']) =>
        (await listPatients(tx, p.workspaceId, query({ sort: 'last', dir }))).rows.map(
          (r) => r.name,
        );

      expect(await order('desc')).toEqual(['Recent', 'Old', 'Sam Test']);
      expect(await order('asc')).toEqual(['Old', 'Recent', 'Sam Test']);
    });
  });
});
