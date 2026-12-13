import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { bookings } from '@/shared/lib/db/schema';
import { addMember, createPractice, type Practice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';

import { countMetric } from './stats-repo';

const book = (p: Practice, day: string, status: 'confirmed' | 'no_show' | 'cancelled') => ({
  ...p,
  startsAt: new Date(`${day}T09:00:00Z`),
  endsAt: new Date(`${day}T09:30:00Z`),
  status,
});

const DECEMBER = { from: new Date('2026-12-01T00:00:00Z'), to: new Date('2027-01-01T00:00:00Z') };

describe('countMetric', () => {
  test('counts by status inside the period, and only for this practice', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Stats');
      const other = await createPractice(tx, 'Someone else');
      const userId = await addMember(tx, p.workspaceId, 'receptionist');
      await tx
        .insert(bookings)
        .values([
          book(p, '2026-12-02', 'confirmed'),
          book(p, '2026-12-03', 'no_show'),
          book(p, '2026-12-04', 'cancelled'),
          book(p, '2026-11-04', 'confirmed'),
          book(other, '2026-12-02', 'confirmed'),
        ]);

      const counts = await withRls(tx, userId, async (rls) => ({
        appointments: await countMetric(rls, p.workspaceId, 'appointments', DECEMBER),
        missed: await countMetric(rls, p.workspaceId, 'missed', DECEMBER),
        cancellations: await countMetric(rls, p.workspaceId, 'cancellations', DECEMBER),
        theirs: await countMetric(rls, other.workspaceId, 'appointments', DECEMBER),
      }));
      expect(counts).toEqual({ appointments: 2, missed: 1, cancellations: 1, theirs: 0 });
    });
  });
});
