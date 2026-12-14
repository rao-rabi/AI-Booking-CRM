import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback } from '@/shared/lib/db/testing/test-db';

import { createInvite, listOpenInvites, revokeInvites } from './invites-repo';

const NOW = new Date('2026-12-14T10:00:00Z');
const LATER = new Date('2026-12-21T10:00:00Z');

function invite(workspaceId: string, invitedBy: string, email = 'sam@example.com') {
  const tokenHash = crypto.randomUUID();
  return { workspaceId, invitedBy, email, role: 'nurse' as const, tokenHash, expiresAt: LATER };
}

describe('practice invites', () => {
  test('the owner invites, sees and revokes invites', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Invite practice');
      const owner = await addMember(tx, p.workspaceId, 'owner');
      const open = await withRls(tx, owner, async (rls) => {
        await createInvite(rls, invite(p.workspaceId, owner));
        await createInvite(rls, invite(p.workspaceId, owner, 'kim@example.com'));
        await revokeInvites(rls, p.workspaceId, NOW, { email: 'sam@example.com' });
        return listOpenInvites(rls, p.workspaceId, NOW);
      });
      expect(open.map((i) => i.email)).toEqual(['kim@example.com']);
    });
  });

  test('staff and other practices can neither see nor create invites', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Invite target');
      const owner = await addMember(tx, p.workspaceId, 'owner');
      const nurse = await addMember(tx, p.workspaceId, 'nurse');
      const other = await createPractice(tx, 'Invite outsider');
      const outsider = await addMember(tx, other.workspaceId, 'owner');
      await withRls(tx, owner, (rls) => createInvite(rls, invite(p.workspaceId, owner)));

      for (const userId of [nurse, outsider]) {
        const seen = await withRls(tx, userId, (rls) => listOpenInvites(rls, p.workspaceId, NOW));
        expect(seen).toEqual([]);
        const code = await withRls(tx, userId, (rls) =>
          errorCode(rls, (sp) => createInvite(sp, invite(p.workspaceId, userId, 'x@example.com'))),
        );
        expect(code).toBe('42501');
      }
    });
  });

  test('nobody can be invited as an owner, or on another person’s name', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Invite checks');
      const owner = await addMember(tx, p.workspaceId, 'owner');
      const nurse = await addMember(tx, p.workspaceId, 'nurse');
      const asOwner = { ...invite(p.workspaceId, owner), role: 'owner' } as never;
      expect(
        await withRls(tx, owner, (rls) => errorCode(rls, (sp) => createInvite(sp, asOwner))),
      ).toBe('23514');
      const forged = invite(p.workspaceId, nurse);
      expect(
        await withRls(tx, owner, (rls) => errorCode(rls, (sp) => createInvite(sp, forged))),
      ).toBe('42501');
    });
  });
});
