/** Per email, and separately per IP address, so neither alone can flood an Inbox. */
export const DAILY_MESSAGES = 3;
export const DAILY_MESSAGES_PER_IP = 10;

export type MessageDeps = {
  verifyHuman: (token: string) => Promise<boolean>;
  /** Messages so far today from this email and from this IP (hashed by the caller). */
  sentToday: () => Promise<{ byEmail: number; byIp: number }>;
  countMessage: () => Promise<void>;
  findOrCreatePatient: () => Promise<string>;
  save: (customerId: string) => Promise<void>;
  logBlocked: (reason: 'bot' | 'limited') => Promise<void>;
};

export type MessageResult = { ok: true } | { ok: false; reason: 'bot' | 'limited' };

/**
 * A patient writes to the practice from its booking page. The text is stored as untrusted
 * data for a person (and, on request, Molly) to read; nothing acts on it automatically.
 */
export async function sendPracticeMessage(
  request: { website: string; turnstileToken: string },
  deps: MessageDeps,
): Promise<MessageResult> {
  // Answer a filled honeypot as if it worked, so the bot learns nothing.
  if (request.website) return { ok: true };

  if (!(await deps.verifyHuman(request.turnstileToken))) {
    await deps.logBlocked('bot');
    return { ok: false, reason: 'bot' };
  }
  const { byEmail, byIp } = await deps.sentToday();
  if (byEmail >= DAILY_MESSAGES || byIp >= DAILY_MESSAGES_PER_IP) {
    await deps.logBlocked('limited');
    return { ok: false, reason: 'limited' };
  }
  await deps.save(await deps.findOrCreatePatient());
  await deps.countMessage();
  return { ok: true };
}
