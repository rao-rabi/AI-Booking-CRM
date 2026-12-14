import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from './schema';

/*
 * Tuned for serverless, where each instance keeps its own pool:
 * - prepare: false, which Supabase's connection poolers need.
 * - A small pool that lets idle connections go, so a burst of instances can't use up the
 *   database's connection limit and take every page down with it.
 */
export function createDb(url: string) {
  const client = postgres(url, {
    prepare: false,
    max: 3,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  return drizzle({ client, schema });
}

export type Db = ReturnType<typeof createDb>;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
