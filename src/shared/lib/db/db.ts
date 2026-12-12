import { serverEnv } from '../env';
import { createDb, type Db } from './client';

let db: Db | undefined;

/** The server's connection. It bypasses RLS: use withRls() for anything a user asked for. */
export function getDb(): Db {
  db ??= createDb(serverEnv().DATABASE_URL);
  return db;
}
