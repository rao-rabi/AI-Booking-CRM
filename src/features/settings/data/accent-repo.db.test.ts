import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback } from '@/shared/lib/db/testing/test-db';
import { sql } from 'drizzle-orm';

import { loadAccent, saveAccent } from './accent-repo';

describe('practice accent', () => {
  test('an owner can change their practice’s accent', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Accent owner');
      const ownerId = await addMember(tx, practice.workspaceId, 'owner');

      const saved = await withRls(tx, ownerId, (rls) =>
        saveAccent(rls, practice.workspaceId, 'indigo'),
      );

      expect(saved).toBe(true);
      expect(await loadAccent(tx, practice.workspaceId)).toBe('indigo');
    });
  });

  test('staff and other practices cannot change it', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Accent target');
      const staffId = await addMember(tx, practice.workspaceId, 'clinician');
      const other = await createPractice(tx, 'Accent outsider');
      const outsiderId = await addMember(tx, other.workspaceId, 'owner');

      for (const userId of [staffId, outsiderId]) {
        const saved = await withRls(tx, userId, (rls) =>
          saveAccent(rls, practice.workspaceId, 'rose'),
        );
        expect(saved).toBe(false);
      }
      expect(await loadAccent(tx, practice.workspaceId)).toBe('teal');
    });
  });

  test('an owner can change only the accent, and only to a preset', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Accent limits');
      const ownerId = await addMember(tx, practice.workspaceId, 'owner');

      const rename = await withRls(tx, ownerId, (rls) =>
        errorCode(rls, (sp) =>
          sp.execute(
            sql`update workspaces set name = 'Hijacked' where id = ${practice.workspaceId}`,
          ),
        ),
      );
      const freeColour = await withRls(tx, ownerId, (rls) =>
        errorCode(rls, (sp) =>
          sp.execute(sql`update workspaces set accent = 'red' where id = ${practice.workspaceId}`),
        ),
      );

      expect(rename).toBe('42501');
      expect(freeColour).toBe('23514');
    });
  });
});
