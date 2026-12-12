import { sql } from 'drizzle-orm';

import type { Db, Tx } from './client';

/**
 * Runs queries as the signed-in user, so Postgres Row Level Security applies to them.
 * A bug in app code then cannot read or write another workspace's rows.
 */
export function withRls<T>(db: Db | Tx, userId: string, run: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    const claims = JSON.stringify({ sub: userId, role: 'authenticated' });
    await tx.execute(sql`select set_config('request.jwt.claims', ${claims}, true)`);
    await tx.execute(sql`set local role authenticated`);
    return run(tx);
  });
}
