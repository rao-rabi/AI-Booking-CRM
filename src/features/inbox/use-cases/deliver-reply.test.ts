import { describe, expect, it, vi } from 'vitest';

import { deliverReply } from './deliver-reply';

const reply = {
  body: 'See you Tuesday at 15:30.',
  to: 'sarah@example.com',
  practiceName: 'Riverside',
};

function deps(overrides: Partial<Parameters<typeof deliverReply>[0]> = {}) {
  return {
    load: vi.fn().mockResolvedValue(reply),
    send: vi.fn().mockResolvedValue({ sent: true }),
    mark: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe('deliverReply', () => {
  it('emails the approved reply with an opt-out line and marks it sent', async () => {
    const d = deps();
    expect(await deliverReply(d)).toBe('sent');
    expect(d.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'sarah@example.com',
        subject: 'A reply from Riverside',
        text: expect.stringContaining('reply to this email with STOP'),
      }),
    );
    expect(d.mark).toHaveBeenCalledWith('sent');
  });

  it('marks a failed send as failed', async () => {
    const d = deps({ send: vi.fn().mockResolvedValue({ sent: false, reason: 'failed' }) });
    expect(await deliverReply(d)).toBe('failed');
    expect(d.mark).toHaveBeenCalledWith('failed');
  });

  it('leaves the reply approved with no email service or no address', async () => {
    const noService = deps({
      send: vi.fn().mockResolvedValue({ sent: false, reason: 'not_configured' }),
    });
    expect(await deliverReply(noService)).toBe('not_sent');
    expect(noService.mark).not.toHaveBeenCalled();

    const noAddress = deps({ load: vi.fn().mockResolvedValue({ ...reply, to: null }) });
    expect(await deliverReply(noAddress)).toBe('not_sent');
    expect(noAddress.send).not.toHaveBeenCalled();
  });
});
