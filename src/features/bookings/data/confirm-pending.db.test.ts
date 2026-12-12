import { describe, expect, test } from 'vitest';

import { bookings } from '@/shared/lib/db/schema';
import { at, createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';

import { confirmByTokenHash } from './confirm-pending';

const NOW = new Date('2026-05-20T12:00:00Z');

describe('confirmByTokenHash', () => {
  test('confirms once, and never after the 15-minute hold', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Public confirm');
      await tx.insert(bookings).values([
        {
          ...at(p, '09:00', '09:30'),
          status: 'pending',
          confirmTokenHash: 'fresh',
          createdAt: new Date(NOW.getTime() - 5 * 60_000),
        },
        {
          ...at(p, '10:00', '10:30'),
          status: 'pending',
          confirmTokenHash: 'stale',
          createdAt: new Date(NOW.getTime() - 20 * 60_000),
        },
      ]);

      expect(await confirmByTokenHash(tx, 'fresh', NOW)).toMatchObject({
        workspaceId: p.workspaceId,
      });
      expect(await confirmByTokenHash(tx, 'fresh', NOW)).toBeNull();
      expect(await confirmByTokenHash(tx, 'stale', NOW)).toBeNull();
      expect(await confirmByTokenHash(tx, 'unknown', NOW)).toBeNull();
    });
  });
});
