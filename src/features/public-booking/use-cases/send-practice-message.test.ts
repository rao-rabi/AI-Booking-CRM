import { describe, expect, it, vi } from 'vitest';

import {
  DAILY_MESSAGES,
  DAILY_MESSAGES_PER_IP,
  sendPracticeMessage,
} from './send-practice-message';

const human = { website: '', turnstileToken: 'token' };

function deps(overrides: Record<string, unknown> = {}) {
  return {
    verifyHuman: vi.fn().mockResolvedValue(true),
    sentToday: vi.fn().mockResolvedValue({ byEmail: 0, byIp: 0 }),
    countMessage: vi.fn().mockResolvedValue(undefined),
    findOrCreatePatient: vi.fn().mockResolvedValue('patient-1'),
    save: vi.fn().mockResolvedValue(undefined),
    logBlocked: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe('sendPracticeMessage', () => {
  it('saves the message for the matched patient and counts it', async () => {
    const d = deps();
    expect(await sendPracticeMessage(human, d)).toEqual({ ok: true });
    expect(d.save).toHaveBeenCalledWith('patient-1');
    expect(d.countMessage).toHaveBeenCalled();
  });

  it('pretends to accept a bot that filled the hidden field, and saves nothing', async () => {
    const d = deps();
    expect(await sendPracticeMessage({ ...human, website: 'spam.example' }, d)).toEqual({
      ok: true,
    });
    expect(d.save).not.toHaveBeenCalled();
    expect(d.verifyHuman).not.toHaveBeenCalled();
  });

  it('blocks a failed bot check and logs it', async () => {
    const d = deps({ verifyHuman: vi.fn().mockResolvedValue(false) });
    expect(await sendPracticeMessage(human, d)).toEqual({ ok: false, reason: 'bot' });
    expect(d.logBlocked).toHaveBeenCalledWith('bot');
    expect(d.save).not.toHaveBeenCalled();
  });

  it('limits per email and per IP, so rotating either alone does not help', async () => {
    for (const sent of [
      { byEmail: DAILY_MESSAGES, byIp: 0 },
      { byEmail: 0, byIp: DAILY_MESSAGES_PER_IP },
    ]) {
      const d = deps({ sentToday: vi.fn().mockResolvedValue(sent) });
      expect(await sendPracticeMessage(human, d)).toEqual({ ok: false, reason: 'limited' });
      expect(d.logBlocked).toHaveBeenCalledWith('limited');
      expect(d.save).not.toHaveBeenCalled();
    }
  });
});
