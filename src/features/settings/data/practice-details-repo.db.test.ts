import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback } from '@/shared/lib/db/testing/test-db';

import type { PracticeDetails } from './practice-details';
import {
  loadPracticeSettings,
  saveOpeningHours,
  savePracticeDetails,
} from './practice-details-repo';

const details = (slug: string): PracticeDetails => ({
  name: 'Harbour Dental',
  addressLine1: '1 Quay Street',
  addressLine2: null,
  town: 'Bristol',
  postcode: 'BS1 4DJ',
  phone: '+441174960000',
  email: 'hello@harbour.example',
  website: null,
  slug,
  bookingEnabled: false,
});

describe('practice details', () => {
  test('the owner saves details and hours under RLS', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Details owner');
      const ownerId = await addMember(tx, practice.workspaceId, 'owner');

      const saved = await withRls(tx, ownerId, async (rls) => [
        await savePracticeDetails(rls, practice.workspaceId, details('harbour-dental-test')),
        await saveOpeningHours(rls, practice.workspaceId, {
          mon: [{ opens: '09:00', closes: '17:00' }],
        }),
      ]);

      expect(saved).toEqual([true, true]);
      expect(await loadPracticeSettings(tx, practice.workspaceId)).toMatchObject({
        name: 'Harbour Dental',
        postcode: 'BS1 4DJ',
        bookingEnabled: false,
        openingHours: { mon: [{ opens: '09:00', closes: '17:00' }] },
      });
    });
  });

  test('staff and other practices change nothing', async () => {
    await inRollback(async (tx) => {
      const practice = await createPractice(tx, 'Details target');
      const nurse = await addMember(tx, practice.workspaceId, 'nurse');
      const other = await createPractice(tx, 'Details outsider');
      const outsider = await addMember(tx, other.workspaceId, 'owner');

      for (const userId of [nurse, outsider]) {
        const saved = await withRls(tx, userId, (rls) =>
          savePracticeDetails(rls, practice.workspaceId, details('taken-over')),
        );
        expect(saved).toBe(false);
      }
      const after = await withRls(tx, nurse, (rls) =>
        loadPracticeSettings(rls, practice.workspaceId),
      );
      expect(after?.name).toBe('Details target');
    });
  });

  test('two practices cannot share a booking address', async () => {
    await inRollback(async (tx) => {
      const first = await createPractice(tx, 'First');
      const second = await createPractice(tx, 'Second');
      const ownerId = await addMember(tx, second.workspaceId, 'owner');
      await savePracticeDetails(tx, first.workspaceId, details('same-address'));

      const code = await withRls(tx, ownerId, (rls) =>
        errorCode(rls, (sp) =>
          savePracticeDetails(sp, second.workspaceId, details('same-address')),
        ),
      );
      expect(code).toBe('23505');
    });
  });
});
