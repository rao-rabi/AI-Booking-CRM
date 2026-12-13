import { describe, expect, test, vi } from 'vitest';

import { changePassword } from './change-password';

const deps = (overrides = {}) => ({
  isDemo: false,
  countAttempt: vi.fn(async () => 1),
  verifyCurrent: vi.fn(async () => true),
  setNew: vi.fn(async () => true),
  ...overrides,
});

describe('changePassword', () => {
  test('changes it once the current password checks out', async () => {
    const d = deps();
    expect(await changePassword(d)).toBe('changed');
    expect(d.setNew).toHaveBeenCalled();
  });

  test('keeps the password when the current one is wrong', async () => {
    const d = deps({ verifyCurrent: vi.fn(async () => false) });
    expect(await changePassword(d)).toBe('wrong_password');
    expect(d.setNew).not.toHaveBeenCalled();
  });

  test('stops guessing after five tries', async () => {
    const d = deps({ countAttempt: vi.fn(async () => 6) });
    expect(await changePassword(d)).toBe('too_many');
    expect(d.verifyCurrent).not.toHaveBeenCalled();
  });

  test('never changes the shared demo account', async () => {
    const d = deps({ isDemo: true });
    expect(await changePassword(d)).toBe('demo');
    expect(d.countAttempt).not.toHaveBeenCalled();
  });
});
