import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from './schema';

// Supabase's transaction pooler (used from serverless) can't keep prepared statements
// between requests, so they are turned off; plain connections work the same either way.
export function createDb(url: string) {
  return drizzle({ client: postgres(url, { prepare: false }), schema });
}

export type Db = ReturnType<typeof createDb>;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
