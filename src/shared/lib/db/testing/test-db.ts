import { afterAll } from 'vitest';

import { createDb, type Tx } from '../client';

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL is not set. See .env.example.');

/** For tests that need real commits, such as concurrent bookings. Clean up afterwards. */
export const testDb = createDb(url);
const db = testDb;
afterAll(() => db.$client.end());

class Rollback extends Error {}

/** Runs a test inside a transaction that is always rolled back, so tests leave no data. */
export async function inRollback(run: (tx: Tx) => Promise<void>) {
  try {
    await db.transaction(async (tx) => {
      await run(tx);
      throw new Rollback();
    });
  } catch (error) {
    if (!(error instanceof Rollback)) throw error;
  }
}

/** Resolves with the Postgres error code a statement fails with, using a savepoint. */
export async function errorCode(tx: Tx, statement: (tx: Tx) => Promise<unknown>) {
  try {
    await tx.transaction(statement);
  } catch (error) {
    const cause = (error as { cause?: { code?: string } }).cause;
    return cause?.code ?? 'unknown';
  }
  return 'none';
}

export type { Tx };
