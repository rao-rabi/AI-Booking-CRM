import { createClient } from '@supabase/supabase-js';

import { serverEnv } from '../env';

/**
 * Full access to Supabase Auth, so it is created only on the server and only where a
 * person has already proved their right to it (an invite link). Null when not configured.
 */
export function createSupabaseAdminClient() {
  const env = serverEnv();
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
