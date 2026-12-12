import { eq, sql } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { customers, recordAccessLog } from '@/shared/lib/db/schema';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback } from '@/shared/lib/db/testing/test-db';

import { addAllergy, loadMedicalRecord, logView, removeAllergy, saveProfile } from './medical-repo';

describe('medical records', () => {
  test('every change is logged with who made it, and views are logged by the app', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Records log');
      const userId = await addMember(tx, p.workspaceId);

      await withRls(tx, userId, async (rls) => {
        await logView(rls, p.workspaceId, p.customerId, userId);
        await saveProfile(rls, p.workspaceId, p.customerId, {
          conditions: 'Asthma',
          medications: '',
          notes: '',
        });
        await saveProfile(rls, p.workspaceId, p.customerId, {
          conditions: 'Asthma, diabetes',
          medications: '',
          notes: '',
        });
        await addAllergy(rls, p.workspaceId, p.customerId, {
          substance: 'Latex',
          reaction: '',
          severity: 'severe',
        });
      });

      const record = await loadMedicalRecord(tx, p.workspaceId, p.customerId);
      expect(record.profile.conditions).toBe('Asthma, diabetes');
      expect(record.access.map((e) => `${e.action}:${e.record}`).sort()).toEqual([
        'create:allergies',
        'create:medical_profiles',
        'update:medical_profiles',
        'view:medical_record',
      ]);
      expect(record.access.every((e) => e.userId === userId)).toBe(true);
    });
  });

  test('the access log cannot be edited, deleted, or written in someone else’s name', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Records append-only');
      const userId = await addMember(tx, p.workspaceId);
      await withRls(tx, userId, (rls) => logView(rls, p.workspaceId, p.customerId, userId));

      const codes = await withRls(tx, userId, async (rls) => [
        await errorCode(rls, (sp) =>
          sp.execute(sql`update record_access_log set action = 'update'`),
        ),
        await errorCode(rls, (sp) => sp.execute(sql`delete from record_access_log`)),
        await errorCode(rls, (sp) => logView(sp, p.workspaceId, p.customerId, crypto.randomUUID())),
        await errorCode(rls, (sp) =>
          sp.insert(recordAccessLog).values({
            workspaceId: p.workspaceId,
            customerId: p.customerId,
            action: 'delete',
            record: 'allergies',
          }),
        ),
      ]);

      expect(codes).toEqual(['42501', '42501', '42501', '42501']);
    });
  });

  test('a patient with medical records cannot be hard-deleted', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Records kept');
      await addAllergy(tx, p.workspaceId, p.customerId, {
        substance: 'Penicillin',
        reaction: '',
        severity: 'mild',
      });

      expect(
        await errorCode(tx, (sp) => sp.delete(customers).where(eq(customers.id, p.customerId))),
      ).toBe('23503');
    });
  });

  test("another practice can neither read nor change a patient's record", async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Records owner');
      await addAllergy(tx, p.workspaceId, p.customerId, {
        substance: 'Latex',
        reaction: '',
        severity: 'severe',
      });
      const other = await createPractice(tx, 'Records outsider');
      const outsiderId = await addMember(tx, other.workspaceId);
      // Read before any withRls: its role switch lasts until this test transaction ends.
      const [allergy] = (await loadMedicalRecord(tx, p.workspaceId, p.customerId)).allergies;

      const seen = await withRls(tx, outsiderId, (rls) =>
        loadMedicalRecord(rls, p.workspaceId, p.customerId),
      );
      const removed = await withRls(tx, outsiderId, (rls) =>
        removeAllergy(rls, p.workspaceId, p.customerId, allergy!.id),
      );
      const write = await withRls(tx, outsiderId, (rls) =>
        errorCode(rls, (sp) =>
          addAllergy(sp, p.workspaceId, p.customerId, {
            substance: 'X',
            reaction: '',
            severity: 'mild',
          }),
        ),
      );

      expect(seen.allergies).toEqual([]);
      expect(seen.access).toEqual([]);
      expect(removed).toBe(false);
      expect(write).toBe('42501');
    });
  });
});
