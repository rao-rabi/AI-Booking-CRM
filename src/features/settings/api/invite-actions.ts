'use server';

import { revalidatePath } from 'next/cache';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { sendEmail } from '@/shared/lib/email/send-email';
import { newLinkToken } from '@/shared/lib/security/link-token';
import { can } from '@/shared/lib/security/permissions';
import { requireMember } from '@/shared/lib/security/require-member';
import { appUrl } from '@/shared/lib/url/app-url';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

import { inviteEmail } from '../data/invite-email';
import { createInvite, revokeInvites } from '../data/invites-repo';
import { listTeam } from '../data/team-repo';
import { inviteSchema, memberIdSchema } from '../data/team-schema';
import { inviteMember } from '../use-cases/invite-member';

export type InviteState = {
  error?: string;
  invite?: { email: string; link: string; emailed: boolean };
};

const REFUSED = {
  not_owner: 'Only the practice owner can invite people.',
  already_member: 'That person is already in your practice.',
} as const;

export async function inviteMemberAction(_: InviteState, form: FormData): Promise<InviteState> {
  const member = await requireMember();
  const parsed = inviteSchema.safeParse({ email: form.get('email'), role: form.get('role') });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { email, role } = parsed.data;
  const [team, practice] = await Promise.all([
    listTeam(getDb(), member.workspaceId),
    getWorkspaceSummary(member),
  ]);
  const now = new Date();
  const linkFor = (token: string) => `${appUrl()}/invite/${token}`;
  const inviter = team.find((m) => m.userId === member.userId)?.name ?? 'The practice owner';

  const result = await inviteMember(
    {
      canManage: can(member.role, 'practice.manage'),
      email,
      teamEmails: team.flatMap((m) => (m.email ? [m.email] : [])),
      now,
    },
    {
      newToken: newLinkToken,
      save: (tokenHash, expiresAt) =>
        withRls(getDb(), member.userId, async (tx) => {
          await revokeInvites(tx, member.workspaceId, now, { email });
          const base = { workspaceId: member.workspaceId, invitedBy: member.userId };
          await createInvite(tx, { ...base, email, role, tokenHash, expiresAt });
        }),
      send: (token) =>
        sendEmail(
          inviteEmail({
            to: email,
            practiceName: practice.name,
            inviter,
            role,
            link: linkFor(token),
          }),
        ),
    },
  );
  if (!result.ok) return { error: REFUSED[result.reason] };
  revalidatePath('/settings/team');
  return { invite: { email, link: linkFor(result.token), emailed: result.emailed } };
}

export async function revokeInviteAction(
  raw: unknown,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const member = await requireMember();
  const id = memberIdSchema.safeParse(raw);
  if (!id.success) return { ok: false, message: 'That invite no longer exists.' };
  if (!can(member.role, 'practice.manage')) return { ok: false, message: REFUSED.not_owner };
  await withRls(getDb(), member.userId, (tx) =>
    revokeInvites(tx, member.workspaceId, new Date(), { id: id.data }),
  );
  revalidatePath('/settings/team');
  return { ok: true };
}
