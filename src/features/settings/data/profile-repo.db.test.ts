import { and, eq } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';

import { members } from '@/shared/lib/db/schema';
import { withRls } from '@/shared/lib/db/rls';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback } from '@/shared/lib/db/testing/test-db';

import { loadProfile, saveProfile } from './profile-repo';

const profile = { displayName: 'Chloe Evans', jobTitle: 'Hygienist' };

describe('member profile', () => {
  test('a member saves their own name and job title', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Profile practice');
      const nurse = await addMember(tx, practice.workspaceId, 'nurse');

      const saved = await withRls(tx, nurse, (rls) =>
        saveProfile(rls, practice.workspaceId, nurse, profile),
      );

      expect(saved).toBe(true);
      expect(await loadProfile(tx, practice.workspaceId, nurse)).toEqual(profile);
    });
  });

  test("nobody edits a colleague's profile, not even the owner", async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Profile colleagues');
      const owner = await addMember(tx, practice.workspaceId, 'owner');
      const nurse = await addMember(tx, practice.workspaceId, 'nurse');

      const saved = await withRls(tx, owner, (rls) =>
        saveProfile(rls, practice.workspaceId, nurse, profile),
      );

      expect(saved).toBe(false);
      expect((await loadProfile(tx, practice.workspaceId, nurse))?.displayName).toBe('');
    });
  });

  test('a member cannot promote themselves', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Profile promotion');
      const nurse = await addMember(tx, practice.workspaceId, 'nurse');

      const code = await withRls(tx, nurse, (rls) =>
        errorCode(rls, (sp) =>
          sp
            .update(members)
            .set({ role: 'owner' })
            .where(and(eq(members.workspaceId, practice.workspaceId), eq(members.userId, nurse))),
        ),
      );

      expect(code).toBe('42501');
    });
  });
});
