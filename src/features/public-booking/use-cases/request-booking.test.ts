import { describe, expect, it, vi } from 'vitest';

import { requestBooking, type RequestDeps } from './request-booking';

const request = { website: '', turnstileToken: 'token' };

function deps(overrides: Partial<RequestDeps> = {}): RequestDeps {
  return {
    verifyHuman: async () => true,
    requestsToday: async () => 0,
    countRequest: vi.fn(async () => undefined),
    findOrCreatePatient: async () => 'patient-1',
    pendingHolds: async () => 0,
    hold: vi.fn(async () => ({ ok: true as const })),
    newToken: () => ({ token: 'secret', hash: 'hashed' }),
    sendConfirmation: vi.fn(async () => ({ sent: true as const })),
    logBlocked: vi.fn(async () => undefined),
    ...overrides,
  };
}

describe('requestBooking', () => {
  it('holds the slot with the token hash and emails the link', async () => {
    const d = deps();

    await expect(requestBooking(request, d)).resolves.toEqual({
      ok: true,
      email: { sent: true },
      token: 'secret',
    });
    expect(d.hold).toHaveBeenCalledWith('patient-1', 'hashed');
    expect(d.sendConfirmation).toHaveBeenCalledWith('secret');
    expect(d.countRequest).toHaveBeenCalledOnce();
  });

  it('pretends to accept a filled honeypot and books nothing', async () => {
    const d = deps();

    await expect(requestBooking({ ...request, website: 'spam.example' }, d)).resolves.toMatchObject(
      { ok: true },
    );
    expect(d.hold).not.toHaveBeenCalled();
  });

  it('blocks a failed bot check and logs it', async () => {
    const d = deps({ verifyHuman: async () => false });

    await expect(requestBooking(request, d)).resolves.toEqual({ ok: false, reason: 'bot' });
    expect(d.logBlocked).toHaveBeenCalledWith('bot');
    expect(d.hold).not.toHaveBeenCalled();
  });

  it('limits by email even when every request comes from a new IP address', async () => {
    const d = deps({ requestsToday: async (contact) => (contact === 'email' ? 3 : 0) });

    await expect(requestBooking(request, d)).resolves.toEqual({ ok: false, reason: 'limited' });
    expect(d.logBlocked).toHaveBeenCalledWith('limited');
  });

  it('refuses a third unconfirmed booking for the same patient', async () => {
    const d = deps({ pendingHolds: async () => 2 });

    await expect(requestBooking(request, d)).resolves.toEqual({
      ok: false,
      reason: 'too_many_pending',
    });
    expect(d.hold).not.toHaveBeenCalled();
  });

  it('reports a slot taken in the meantime and sends no email', async () => {
    const d = deps({ hold: async () => ({ ok: false, reason: 'clash' }) });

    await expect(requestBooking(request, d)).resolves.toEqual({ ok: false, reason: 'unavailable' });
    expect(d.sendConfirmation).not.toHaveBeenCalled();
  });
});
