import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { bookings } from '@/shared/lib/db/schema';
import { addMember, at, createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';

import { loadDaily, loadServiceRevenue, loadStaffLoad } from './insights-repo';

const june = {
  from: new Date('2026-06-01T00:00:00+01:00'),
  to: new Date('2026-06-02T00:00:00+01:00'),
  timeZone: 'Europe/London',
};

describe('insights repository', () => {
  test('counts by status and earns revenue only from attended appointments', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Insights test');
      await tx.insert(bookings).values([
        { ...at(practice, '08:00', '08:30'), status: 'completed' },
        { ...at(practice, '09:00', '09:30'), status: 'no_show' },
        { ...at(practice, '10:00', '10:30'), status: 'cancelled' },
        { ...at(practice, '11:00', '11:30'), status: 'confirmed' },
      ]);

      const daily = await loadDaily(tx, practice.workspaceId, june);
      const services = await loadServiceRevenue(tx, practice.workspaceId, june);
      const [load] = await loadStaffLoad(tx, practice.workspaceId, june);

      expect(daily).toEqual([
        { day: '2026-06-01', booked: 3, attended: 1, missed: 1, cancelled: 1, revenuePence: 4500 },
      ]);
      expect(services).toEqual([{ name: 'Check-up', revenuePence: 4500, count: 1 }]);
      expect(load?.bookedMin).toBe(90);
    });
  });

  test('a clinician with no appointments still appears, at zero', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Insights idle');

      const [load] = await loadStaffLoad(tx, practice.workspaceId, june);

      expect(load).toMatchObject({ name: 'Dr Test', bookedMin: 0 });
    });
  });

  test("never reads another practice's figures", async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Insights owner');
      await tx.insert(bookings).values({ ...at(practice, '08:00', '08:30'), status: 'completed' });
      const other = await createPractice(tx, 'Insights outsider');
      const outsiderId = await addMember(tx, other.workspaceId);

      const daily = await withRls(tx, outsiderId, (rls) =>
        loadDaily(rls, practice.workspaceId, june),
      );

      expect(daily).toEqual([]);
    });
  });
});
