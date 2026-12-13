import { beforeEach, describe, expect, test, vi } from 'vitest';

import { createMemoryCounter } from '@/shared/lib/security/attempt-counter';

import { signUp, SIGN_UP_LIMITS, type SignUpDeps, type SignUpInput } from './sign-up';

let deps: SignUpDeps & {
  createAccount: ReturnType<typeof vi.fn>;
  saveRequest: ReturnType<typeof vi.fn>;
  logEvent: ReturnType<typeof vi.fn>;
  passesBotCheck: ReturnType<typeof vi.fn>;
};

beforeEach(() => {
  deps = {
    counter: createMemoryCounter(),
    passesBotCheck: vi.fn(async () => true),
    createAccount: vi.fn(async () => ({ userId: 'user-1', signedIn: true })),
    saveRequest: vi.fn(async () => {}),
    logEvent: vi.fn(async () => {}),
  };
});

const input = (change: Partial<SignUpInput> = {}): SignUpInput => ({
  fullName: 'Amira Khan',
  practiceName: 'Harbour Dental',
  email: 'amira@example.com',
  password: 'a long enough password',
  honeypot: '',
  ipHash: 'ip-1',
  emailHash: 'email-1',
  ...change,
});

describe('signUp', () => {
  test('creates the account and a request for the practice, then waits for approval', async () => {
    expect(await signUp(input(), deps)).toEqual({ ok: true, next: 'pending' });
    expect(deps.saveRequest).toHaveBeenCalledWith({
      userId: 'user-1',
      fullName: 'Amira Khan',
      practiceName: 'Harbour Dental',
      email: 'amira@example.com',
    });
  });

  test('asks them to confirm their email when the account is not signed in yet', async () => {
    deps.createAccount.mockResolvedValue({ userId: 'user-1', signedIn: false });
    expect(await signUp(input(), deps)).toEqual({ ok: true, next: 'check-email' });
  });

  test('an email already in use looks the same as a new one and creates no request', async () => {
    deps.createAccount.mockResolvedValue('exists');
    expect(await signUp(input(), deps)).toEqual({ ok: true, next: 'check-email' });
    expect(deps.saveRequest).not.toHaveBeenCalled();
  });

  test('a filled-in hidden field is treated as a bot, told nothing and logged', async () => {
    expect(await signUp(input({ honeypot: 'http://spam' }), deps)).toEqual({
      ok: true,
      next: 'check-email',
    });
    expect(deps.createAccount).not.toHaveBeenCalled();
    expect(deps.logEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'bot_check_failed' }),
    );
  });

  test('a failed bot check creates nothing', async () => {
    deps.passesBotCheck.mockResolvedValue(false);
    expect(await signUp(input(), deps)).toEqual({ ok: false, reason: 'bot' });
    expect(deps.createAccount).not.toHaveBeenCalled();
  });

  test('one email is limited even when every attempt comes from a new IP', async () => {
    for (let i = 0; i < SIGN_UP_LIMITS.perEmail.max; i++)
      await signUp(input({ ipHash: `ip-${i}` }), deps);
    expect(await signUp(input({ ipHash: 'fresh-ip' }), deps)).toEqual({
      ok: false,
      reason: 'limited',
    });
    expect(deps.logEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'rate_limited' }));
  });

  test('one IP is limited across many different emails', async () => {
    for (let i = 0; i < SIGN_UP_LIMITS.perIp.max; i++)
      await signUp(input({ emailHash: `e-${i}` }), deps);
    expect(await signUp(input({ emailHash: 'new-email' }), deps)).toEqual({
      ok: false,
      reason: 'limited',
    });
  });

  test('a password the auth service rejects as weak is reported, with nothing saved', async () => {
    deps.createAccount.mockResolvedValue('weak');
    expect(await signUp(input(), deps)).toEqual({ ok: false, reason: 'weak' });
    expect(deps.saveRequest).not.toHaveBeenCalled();
  });
});
