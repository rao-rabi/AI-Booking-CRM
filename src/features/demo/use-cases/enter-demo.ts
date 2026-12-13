import type { AttemptCounter } from '@/shared/lib/security/attempt-counter';
import type { SecurityEvent } from '@/shared/lib/security/security-events';

/** Generous for a curious visitor, tight enough that a script cannot hammer the sandbox. */
export const DEMO_LIMIT = { max: 20, windowSeconds: 60 * 60 } as const;

export type EnterDemoDeps = {
  counter: AttemptCounter;
  signInAsDemo: () => Promise<boolean>;
  logEvent: (event: SecurityEvent) => Promise<void>;
};

export type EnterDemoResult = 'entered' | 'busy' | 'unavailable';

/** Signs a visitor into the shared sandbox practice, limited per IP. */
export async function enterDemo(ipHash: string, deps: EnterDemoDeps): Promise<EnterDemoResult> {
  const key = `demo:ip:${ipHash}`;
  if ((await deps.counter.increment(key, DEMO_LIMIT.windowSeconds)) > DEMO_LIMIT.max) {
    await deps.logEvent({ type: 'rate_limited', ipHash, detail: { route: 'demo' } });
    return 'busy';
  }
  return (await deps.signInAsDemo()) ? 'entered' : 'unavailable';
}
