import type { EmailResult } from '@/shared/lib/email/send-email';

export const INVITE_DAYS = 7;

type Deps = {
  newToken: () => { token: string; hash: string };
  /** Replaces any open invite for the same address with this one. */
  save: (tokenHash: string, expiresAt: Date) => Promise<void>;
  send: (token: string) => Promise<EmailResult>;
};

export type InviteResult =
  | { ok: true; token: string; emailed: boolean }
  | { ok: false; reason: 'not_owner' | 'already_member' };

/** The owner invites one address with one role. The link is shown and also emailed. */
export async function inviteMember(
  input: { canManage: boolean; email: string; teamEmails: string[]; now: Date },
  deps: Deps,
): Promise<InviteResult> {
  if (!input.canManage) return { ok: false, reason: 'not_owner' };
  if (input.teamEmails.some((email) => email.toLowerCase() === input.email)) {
    return { ok: false, reason: 'already_member' };
  }
  const { token, hash } = deps.newToken();
  const expiresAt = new Date(input.now.getTime() + INVITE_DAYS * 24 * 60 * 60 * 1000);
  await deps.save(hash, expiresAt);
  const email = await deps.send(token);
  return { ok: true, token, emailed: email.sent };
}
