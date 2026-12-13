import { beforeEach, describe, expect, test, vi } from 'vitest';

import { createMemoryCounter } from '@/shared/lib/security/attempt-counter';

import { DEMO_LIMIT, enterDemo, type EnterDemoDeps } from './enter-demo';

let deps: EnterDemoDeps & {
  signInAsDemo: ReturnType<typeof vi.fn>;
  logEvent: ReturnType<typeof vi.fn>;
};

beforeEach(() => {
  deps = {
    counter: createMemoryCounter(),
    signInAsDemo: vi.fn(async () => true),
    logEvent: vi.fn(async () => {}),
  };
});

describe('entering the demo', () => {
  test('signs the visitor into the sandbox', async () => {
    expect(await enterDemo('ip-1', deps)).toBe('entered');
    expect(deps.signInAsDemo).toHaveBeenCalledOnce();
  });

  test('turns a script away after the hourly limit and logs it', async () => {
    for (let i = 0; i < DEMO_LIMIT.max; i++) await enterDemo('ip-1', deps);
    deps.signInAsDemo.mockClear();

    expect(await enterDemo('ip-1', deps)).toBe('busy');
    expect(deps.signInAsDemo).not.toHaveBeenCalled();
    expect(deps.logEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'rate_limited', ipHash: 'ip-1' }),
    );
  });

  test('reports the sandbox as unavailable when sign-in fails', async () => {
    deps.signInAsDemo.mockResolvedValueOnce(false);
    expect(await enterDemo('ip-2', deps)).toBe('unavailable');
  });
});
