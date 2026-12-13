import { sql } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';

import { inRollback } from '@/shared/lib/db/testing/test-db';

import { accountExists } from './account-repo';

describe('account lookup', () => {
  it('finds an account whatever the case of the email, and nothing for a stranger', async () => {
    await inRollback(async (tx) => {
      const id = crypto.randomUUID();
      await tx.execute(
        sql`insert into auth.users (id, email) values (${id}, 'Lock.Test@example.com')`,
      );
      expect(await accountExists(tx as never, 'lock.test@EXAMPLE.com')).toBe(true);
      expect(await accountExists(tx as never, 'nobody.here@example.com')).toBe(false);
    });
  });
});
