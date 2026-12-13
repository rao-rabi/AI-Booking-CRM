import { beforeEach, describe, expect, test, vi } from 'vitest';

import { createMemoryCounter } from '@/shared/lib/security/attempt-counter';

import { signIn, SIGN_IN_LIMITS, type SignInDeps } from './sign-in';

const CORRECT = 'correct horse';
let deps: SignInDeps & {
  authenticate: ReturnType<typeof vi.fn>;
  logEvent: ReturnType<typeof vi.fn>;
  alertLocked: ReturnType<typeof vi.fn>;
};

beforeEach(() => {
  deps = {
    counter: createMemoryCounter(),
    authenticate: vi.fn(async (_email: string, password: string) =>
      password === CORRECT ? ('ok' as const) : ('invalid' as const),
    ),
    logEvent: vi.fn(async () => {}),
    alertLocked: vi.fn(async () => {}),
  };
});

const attempt = (password: string, ip = 'ip-1', account = 'account-1') =>
  signIn({ email: `${account}@example.com`, password, ipHash: ip, emailHash: account }, deps);

async function failTimes(times: number, ipFor: (i: number) => string, account = 'account-1') {
  for (let i = 0; i < times; i++) await attempt('wrong', ipFor(i), account);
}

describe('signIn', () => {
  test('signs in with the right password', async () => {
    expect(await attempt(CORRECT)).toEqual({ ok: true });
    expect(deps.logEvent).not.toHaveBeenCalled();
  });

  test('rejects a wrong password with a generic reason and logs it without the email', async () => {
    expect(await attempt('wrong')).toEqual({ ok: false, reason: 'invalid' });
    expect(deps.logEvent).toHaveBeenCalledWith({
      type: 'sign_in_failed',
      ipHash: 'ip-1',
      detail: { emailHash: 'account-1' },
    });
    expect(JSON.stringify(deps.logEvent.mock.calls)).not.toContain('@');
  });

  test('locks an IP after 5 failures, even across different accounts', async () => {
    for (let i = 0; i < SIGN_IN_LIMITS.perIp.max; i++)
      await attempt('wrong', 'ip-1', `account-${i}`);

    expect(await attempt(CORRECT, 'ip-1', 'someone-else')).toEqual({ ok: false, reason: 'locked' });
  });

  test('locks an account after 10 failures from rotating IPs', async () => {
    await failTimes(SIGN_IN_LIMITS.perAccount.max, (i) => `rotating-ip-${i}`);

    const result = await attempt(CORRECT, 'fresh-ip');
    expect(result).toEqual({ ok: false, reason: 'locked' });
    expect(deps.logEvent).toHaveBeenLastCalledWith(
      expect.objectContaining({ type: 'sign_in_blocked', ipHash: 'fresh-ip' }),
    );
  });

  test('alerts the account holder once, as the account locks', async () => {
    await failTimes(SIGN_IN_LIMITS.perAccount.max + 3, (i) => `rotating-ip-${i}`);

    expect(deps.alertLocked).toHaveBeenCalledTimes(1);
    expect(deps.alertLocked).toHaveBeenCalledWith('account-1@example.com');
    expect(deps.logEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'account_locked', detail: { emailHash: 'account-1' } }),
    );
  });

  test('does not alert anyone for a few wrong passwords', async () => {
    await failTimes(SIGN_IN_LIMITS.perAccount.max - 1, (i) => `rotating-ip-${i}`);
    expect(deps.alertLocked).not.toHaveBeenCalled();
  });

  test('does not check the password while locked', async () => {
    await failTimes(SIGN_IN_LIMITS.perIp.max, () => 'ip-1');
    deps.authenticate.mockClear();

    await attempt(CORRECT);
    expect(deps.authenticate).not.toHaveBeenCalled();
  });

  test('stays open just below the limits', async () => {
    await failTimes(SIGN_IN_LIMITS.perIp.max - 1, () => 'ip-1');

    expect(await attempt(CORRECT)).toEqual({ ok: true });
  });

  test('lets an outage error through instead of counting it as a failure', async () => {
    deps.authenticate.mockRejectedValueOnce(new Error('auth service down'));

    await expect(attempt(CORRECT)).rejects.toThrow('auth service down');
    expect(await deps.counter.count('sign-in:ip:ip-1')).toBe(0);
  });
});
