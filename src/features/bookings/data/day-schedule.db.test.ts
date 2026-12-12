import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { bookings } from '@/shared/lib/db/schema';
import { addMember, at, createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';

import { loadDaySchedule } from './day-schedule';

describe('loadDaySchedule', () => {
  test("returns the practice's clinicians and live appointments for one London day", async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Day view test');
      await tx.insert(bookings).values([
        { ...at(practice, '09:00', '09:30'), status: 'confirmed' },
        { ...at(practice, '10:00', '10:30'), status: 'cancelled' },
        // 23:30 UTC on 1 June is 00:30 on 2 June in London, so it belongs to the next day.
        { ...at(practice, '23:30', '23:59'), status: 'confirmed' },
      ]);

      const day = await loadDaySchedule(tx, practice.workspaceId, '2026-06-01');

      expect(day?.staff.map((s) => s.name)).toEqual(['Dr Test']);
      expect(day?.bookings).toHaveLength(1);
      expect(day?.bookings[0]).toMatchObject({
        patientName: 'Sam Test',
        serviceName: 'Check-up',
        status: 'confirmed',
      });
    });
  });

  test("shows another practice's member nothing, even when asked for its workspace", async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Day view owner');
      await tx.insert(bookings).values({ ...at(practice, '09:00', '09:30'), status: 'confirmed' });
      const other = await createPractice(tx, 'Day view outsider');
      const outsiderId = await addMember(tx, other.workspaceId);

      const day = await withRls(tx, outsiderId, (rls) =>
        loadDaySchedule(rls, practice.workspaceId, '2026-06-01'),
      );

      expect(day).toBeNull();
    });
  });
});
