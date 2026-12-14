import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { routeEmail, sendEmail } from './send-email';

const email = { to: 'patient@example.com', subject: 'Confirm your appointment', text: 'Hi' };

describe('routeEmail', () => {
  it('leaves the email alone with no sandbox', () => {
    expect(routeEmail(email, '')).toEqual(email);
  });

  it('sends everything to the sandbox and names the real recipient', () => {
    expect(routeEmail(email, 'owner@example.com')).toEqual({
      to: 'owner@example.com',
      subject: '[for patient@example.com] Confirm your appointment',
      text: 'Hi',
    });
  });
});

describe('sendEmail', () => {
  // Never reach the real Resend, whatever keys the developer's env file holds.
  beforeEach(() => {
    vi.stubEnv('RESEND_API_KEY', '');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('no network in tests')));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('reports not configured without a key', async () => {
    expect(await sendEmail(email)).toEqual({ sent: false, reason: 'not_configured' });
  });

  it('posts to Resend and reports a failure without throwing', async () => {
    vi.stubEnv('EMAIL_FROM', 'Adnexium Dental CRM <onboarding@resend.dev>');
    vi.stubEnv('EMAIL_SANDBOX_TO', 'owner@example.com');
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: 'e1' })))
      .mockRejectedValueOnce(new Error('offline'));
    vi.stubGlobal('fetch', fetchMock);

    expect(await sendEmail(email, 'key')).toEqual({ sent: true });
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toMatchObject({
      to: ['owner@example.com'],
    });
    expect(await sendEmail(email, 'key')).toEqual({ sent: false, reason: 'failed' });
  });
});
