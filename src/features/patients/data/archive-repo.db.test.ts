import { eq } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { bookings, recordAccessLog } from '@/shared/lib/db/schema';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback, type Tx } from '@/shared/lib/db/testing/test-db';

import { hasUpcoming, setArchived } from './archive-repo';
import { listPatients } from './patient-list-repo';
import { loadPatientSummary } from './patient-summary-repo';

const listed = async (tx: Tx, ws: string, view: 'all' | 'archived') =>
  (await listPatients(tx, ws, { q: '', view, sort: 'name', dir: 'asc', page: 0 })).rows.map(
    (r) => r.name,
  );

describe('archiving patients', () => {
  test('an archived patient leaves the lists, keeps their record, and is logged', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Archive');
      const user = await addMember(tx, p.workspaceId);
      // As the signed-in member, under RLS: the log row must come from the trigger.
      const archived = await withRls(tx, user, (rls) =>
        setArchived(rls, p.workspaceId, p.customerId, true),
      );
      expect(archived).toBe(true);

      expect(await listed(tx, p.workspaceId, 'all')).toEqual([]);
      expect(await listed(tx, p.workspaceId, 'archived')).toEqual(['Sam Test']);
      const summary = await loadPatientSummary(tx, p.workspaceId, 'Europe/London');
      expect(summary.views).toMatchObject({ all: 0, archived: 1 });
      const log = await tx
        .select({ record: recordAccessLog.record, userId: recordAccessLog.userId })
        .from(recordAccessLog)
        .where(eq(recordAccessLog.customerId, p.customerId));
      expect(log).toEqual([{ record: 'archive_status', userId: user }]);

      await setArchived(tx, p.workspaceId, p.customerId, false);
      expect(await listed(tx, p.workspaceId, 'all')).toEqual(['Sam Test']);
    });
  });

  test('another practice cannot archive the patient', async () => {
    await inRollback(async (tx) => {
      const ours = await createPractice(tx, 'Ours');
      const theirs = await createPractice(tx, 'Theirs');
      expect(await setArchived(tx, theirs.workspaceId, ours.customerId, true)).toBe(false);
    });
  });

  test('sees an appointment still ahead', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Ahead');
      const startsAt = new Date(Date.now() + 86_400_000);
      await tx.insert(bookings).values({
        ...p,
        startsAt,
        endsAt: new Date(startsAt.getTime() + 1_800_000),
        status: 'confirmed',
      });
      expect(await hasUpcoming(tx, p.workspaceId, p.customerId)).toBe(true);
    });
  });
});
