'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { serverEnv } from '@/shared/lib/env';
import { getAttemptCounter } from '@/shared/lib/security/attempt-counter';
import { getClientIp } from '@/shared/lib/security/client-ip';
import { hashIdentifier } from '@/shared/lib/security/hash';
import { logSecurityEvent } from '@/shared/lib/security/security-events';
import { createSupabaseServerClient } from '@/shared/lib/supabase/server';

import { demoCredentials } from '../data/demo-credentials';
import { enterDemo } from '../use-cases/enter-demo';

export async function tryDemoAction(): Promise<void> {
  const ipHash = hashIdentifier(getClientIp(await headers()), serverEnv().IP_HASH_SALT);
  const result = await enterDemo(ipHash, {
    counter: getAttemptCounter(),
    logEvent: logSecurityEvent,
    signInAsDemo: async () => {
      const demo = demoCredentials();
      if (!demo) return false;
      const supabase = await createSupabaseServerClient();
      // Any session already open is replaced: the sandbox is a separate account.
      const { error } = await supabase.auth.signInWithPassword(demo);
      return !error;
    },
  });
  redirect(result === 'entered' ? '/dashboard' : `/sign-in?error=demo-${result}`);
}
