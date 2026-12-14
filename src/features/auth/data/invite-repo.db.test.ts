import { eq } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';

import { invites, members } from '@/shared/lib/db/schema';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';
import { sql } from 'drizzle-orm';

import { findOpenInvite, joinPractice } from './invite-repo';

const NOW = new Date('2026-12-14T10:00:00Z');

describe('joining a practice by invite', () => {
  test('an open invite joins the person once, in the invited role', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Join practice');
      const owner = await addMember(tx, p.workspaceId, 'owner');
      await tx.insert(invites).values({
        workspaceId: p.workspaceId,
        email: 'sam@example.com',
        role: 'receptionist',
        tokenHash: 'hash-1',
        invitedBy: owner,
        expiresAt: new Date('2026-12-21T10:00:00Z'),
      });
      const invite = await findOpenInvite(tx, 'hash-1', NOW);
      expect(invite).toMatchObject({ practiceName: 'Join practice', role: 'receptionist' });

      const userId = crypto.randomUUID();
      await tx.execute(
        sql`insert into auth.users (id, email) values (${userId}, 'sam@example.com')`,
      );
      const join = { invite: invite!, userId, displayName: 'Sam Jones' };
      expect(await joinPractice(tx, join, NOW)).toBe(true);
      expect(await joinPractice(tx, join, NOW)).toBe(false);

      const [member] = await tx.select().from(members).where(eq(members.userId, userId));
      expect(member).toMatchObject({ role: 'receptionist', displayName: 'Sam Jones' });
      expect(await findOpenInvite(tx, 'hash-1', NOW)).toBeNull();
    });
  });

  test('an expired invite is not found', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Expired practice');
      const owner = await addMember(tx, p.workspaceId, 'owner');
      await tx.insert(invites).values({
        workspaceId: p.workspaceId,
        email: 'old@example.com',
        role: 'nurse',
        tokenHash: 'hash-old',
        invitedBy: owner,
        expiresAt: new Date('2026-12-13T10:00:00Z'),
      });
      expect(await findOpenInvite(tx, 'hash-old', NOW)).toBeNull();
    });
  });
});
