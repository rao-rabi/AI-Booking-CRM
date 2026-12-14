import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback } from '@/shared/lib/db/testing/test-db';

import { loadPhoto, removePhoto, savePhoto } from './photo-repo';

const photo = { contentType: 'image/webp' as const, bytes: Buffer.from('RIFF0000WEBPVP8 ') };

describe('clinician photos', () => {
  test('the owner adds, replaces and removes a photo', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Photo practice');
      const owner = await addMember(tx, p.workspaceId, 'owner');

      await withRls(tx, owner, async (rls) => {
        await savePhoto(rls, p.workspaceId, p.staffId, photo);
        await savePhoto(rls, p.workspaceId, p.staffId, { ...photo, contentType: 'image/png' });
      });
      expect((await loadPhoto(tx, p.staffId))?.contentType).toBe('image/png');

      await withRls(tx, owner, (rls) => removePhoto(rls, p.workspaceId, p.staffId));
      expect(await loadPhoto(tx, p.staffId)).toBeNull();
    });
  });

  test('staff and other practices cannot change photos', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Photo target');
      const nurse = await addMember(tx, p.workspaceId, 'nurse');
      const other = await createPractice(tx, 'Photo outsider');
      const outsider = await addMember(tx, other.workspaceId, 'owner');

      for (const userId of [nurse, outsider]) {
        const code = await withRls(tx, userId, (rls) =>
          errorCode(rls, (sp) => savePhoto(sp, p.workspaceId, p.staffId, photo)),
        );
        expect(code).toBe('42501');
      }
      // An outsider can't attach a photo to another practice's clinician through their own.
      const crossed = await withRls(tx, outsider, (rls) =>
        errorCode(rls, (sp) => savePhoto(sp, other.workspaceId, p.staffId, photo)),
      );
      expect(crossed).toBe('23503');
    });
  });

  test('the database refuses other file types and oversized files', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Photo checks');
      const svg = { contentType: 'image/svg+xml', bytes: Buffer.from('<svg/>') } as never;
      const huge = { ...photo, bytes: Buffer.alloc(300 * 1024 + 1) };
      expect(await errorCode(tx, (sp) => savePhoto(sp, p.workspaceId, p.staffId, svg))).toBe(
        '23514',
      );
      expect(await errorCode(tx, (sp) => savePhoto(sp, p.workspaceId, p.staffId, huge))).toBe(
        '23514',
      );
    });
  });
});
