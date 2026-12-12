import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

import { serverEnv } from '../env';

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const env = serverEnv();
  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot set cookies. The proxy refreshes the session
          // on every request, so nothing is lost here; actions can set them.
        }
      },
    },
  });
}
