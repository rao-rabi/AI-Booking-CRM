import { sql } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { accessRequests, platformAdmins } from '@/shared/lib/db/schema';
import { errorCode, inRollback, type Tx } from '@/shared/lib/db/testing/test-db';

import { findOwnRequest, insertAccessRequest } from './access-request-repo';

async function applicant(tx: Tx, name: string) {
  const id = crypto.randomUUID();
  await tx.execute(sql`insert into auth.users (id, email) values (${id}, ${`${id}@example.com`})`);
  await insertAccessRequest(tx, {
    userId: id,
    fullName: name,
    practiceName: `${name} Dental`,
    email: `${id}@example.com`,
  });
  return id;
}

describe('access requests', () => {
  test('an applicant sees their own request and nobody else’s', async () => {
    await inRollback(async (tx) => {
      const amira = await applicant(tx, 'Amira');
      await applicant(tx, 'Ben');

      const visible = await withRls(tx, amira, (rls) => rls.select().from(accessRequests));

      expect(visible.map((r) => r.fullName)).toEqual(['Amira']);
      expect(await withRls(tx, amira, (rls) => findOwnRequest(rls, amira))).toMatchObject({
        status: 'pending',
        practiceName: 'Amira Dental',
      });
    });
  });

  test('a second request for one account is ignored', async () => {
    await inRollback(async (tx) => {
      const amira = await applicant(tx, 'Amira');
      await insertAccessRequest(tx, {
        userId: amira,
        fullName: 'Amira again',
        practiceName: 'Other',
        email: 'x@example.com',
      });
      const rows = await tx.select().from(accessRequests);
      expect(rows.filter((r) => r.userId === amira).map((r) => r.fullName)).toEqual(['Amira']);
    });
  });

  test('nobody can approve themselves from the browser', async () => {
    await inRollback(async (tx) => {
      const amira = await applicant(tx, 'Amira');
      const code = await errorCode(tx, (t) =>
        withRls(t, amira, (rls) => rls.update(accessRequests).set({ status: 'approved' })),
      );
      expect(code).toBe('42501');
      const self = await errorCode(tx, (t) =>
        withRls(t, amira, (rls) => rls.insert(platformAdmins).values({ userId: amira })),
      );
      expect(self).toBe('42501');
    });
  });

  test('a platform admin sees every request', async () => {
    await inRollback(async (tx) => {
      const amira = await applicant(tx, 'Amira');
      const ben = await applicant(tx, 'Ben');
      const admin = await applicant(tx, 'Admin');
      await tx.insert(platformAdmins).values({ userId: admin });

      const visible = await withRls(tx, admin, (rls) => rls.select().from(accessRequests));

      expect(visible.map((r) => r.userId)).toEqual(expect.arrayContaining([amira, ben, admin]));
    });
  });
});
