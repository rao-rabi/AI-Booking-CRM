import { eq, inArray, sql } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';

import { accessRequests, members, platformAdmins, workspaces } from '@/shared/lib/db/schema';
import { inRollback, type Tx } from '@/shared/lib/db/testing/test-db';

import { approveRequest, rejectRequest, type DecideDeps } from '../use-cases/decide-request';
import { listAdminEmails } from './admin-emails-repo';
import { createPractice, listRequests, lockPending, recordDecision } from './requests-repo';

async function user(tx: Tx, email: string) {
  const id = crypto.randomUUID();
  await tx.execute(sql`insert into auth.users (id, email) values (${id}, ${email})`);
  return id;
}

async function request(tx: Tx, practiceName: string) {
  const userId = await user(tx, `${crypto.randomUUID()}@example.com`);
  const [row] = await tx
    .insert(accessRequests)
    .values({ userId, fullName: 'Amira Khan', practiceName, email: 'amira@example.com' })
    .returning({ id: accessRequests.id });
  return { id: row!.id, userId };
}

const deps = (tx: Tx, adminId: string): DecideDeps => ({
  lockPending: (id) => lockPending(tx, id),
  createPractice: (name, ownerId) => createPractice(tx, name, ownerId),
  recordApproval: (id, workspaceId) =>
    recordDecision(tx, id, { adminId, status: 'approved', workspaceId }),
  recordRejection: (id, note) => recordDecision(tx, id, { adminId, status: 'rejected', note }),
});

describe('deciding practice requests', () => {
  test('approval creates the practice with the applicant as owner, once', async () => {
    await inRollback(async (tx) => {
      const admin = await user(tx, 'admin@example.com');
      const amira = await request(tx, 'Harbour Dental');

      expect((await approveRequest(deps(tx, admin), amira.id)).ok).toBe(true);
      expect((await approveRequest(deps(tx, admin), amira.id)).ok).toBe(false);

      const [saved] = await tx.select().from(accessRequests).where(eq(accessRequests.id, amira.id));
      expect(saved).toMatchObject({ status: 'approved', decidedBy: admin });
      const [practice] = await tx
        .select()
        .from(workspaces)
        .where(eq(workspaces.id, saved!.workspaceId!));
      expect(practice?.name).toBe('Harbour Dental');
      const owners = await tx.select().from(members).where(eq(members.workspaceId, practice!.id));
      expect(owners).toMatchObject([{ userId: amira.userId, role: 'owner' }]);
    });
  });

  test('each approved practice gets its own booking address', async () => {
    await inRollback(async (tx) => {
      const first = await createPractice(tx, 'Quayside Smile Studio', await user(tx, 'a@x.test'));
      const second = await createPractice(tx, 'Quayside Smile Studio', await user(tx, 'b@x.test'));

      const slugs = await tx
        .select({ id: workspaces.id, slug: workspaces.slug })
        .from(workspaces)
        .where(inArray(workspaces.id, [first, second]));
      expect(slugs.map((row) => row.slug).sort()).toEqual([
        'quayside-smile-studio',
        'quayside-smile-studio-2',
      ]);
    });
  });

  test('a rejection keeps the reason and creates nothing', async () => {
    await inRollback(async (tx) => {
      const admin = await user(tx, 'admin@example.com');
      const ben = await request(tx, 'Ben Dental');
      const before = await tx.select({ id: workspaces.id }).from(workspaces);

      await rejectRequest(deps(tx, admin), ben.id, 'UK practices only for now.');

      expect(await listRequests(tx, 'rejected')).toMatchObject([
        { practiceName: 'Ben Dental', decisionNote: 'UK practices only for now.' },
      ]);
      expect(await tx.select({ id: workspaces.id }).from(workspaces)).toHaveLength(before.length);
    });
  });

  test('admins are emailed at the address on their account', async () => {
    await inRollback(async (tx) => {
      const admin = await user(tx, 'admin@example.com');
      await tx.insert(platformAdmins).values({ userId: admin });
      expect(await listAdminEmails(tx as never)).toContain('admin@example.com');
    });
  });
});
