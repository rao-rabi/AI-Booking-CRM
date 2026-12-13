import { eq } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { customers } from '@/shared/lib/db/schema';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';

import { searchPatients } from './patient-search';

describe('searchPatients', () => {
  test('finds by name or phone digits, and treats % as a plain character', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Search test');
      await tx.insert(customers).values([
        { workspaceId: practice.workspaceId, name: 'Sarah Mitchell', phone: '+447700911222' },
        { workspaceId: practice.workspaceId, name: 'Tom 100% Jones', phone: '+447700933444' },
      ]);
      const names = async (query: string) =>
        (await searchPatients(tx, practice.workspaceId, query)).map((p) => p.name);

      expect(await names('mitch')).toEqual(['Sarah Mitchell']);
      expect(await names('07700 911')).toEqual(['Sarah Mitchell']);
      expect(await names('%')).toEqual(['Tom 100% Jones']);
    });
  });

  test('leaves out archived patients', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Archived search');
      await tx
        .update(customers)
        .set({ archivedAt: new Date() })
        .where(eq(customers.id, p.customerId));
      expect(await searchPatients(tx, p.workspaceId, 'Sam')).toEqual([]);
    });
  });

  test("never returns another practice's patients", async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Search owner');
      const other = await createPractice(tx, 'Search outsider');
      const outsiderId = await addMember(tx, other.workspaceId);

      const found = await withRls(tx, outsiderId, (rls) =>
        searchPatients(rls, practice.workspaceId, 'Sam'),
      );

      expect(found).toEqual([]);
    });
  });
});
