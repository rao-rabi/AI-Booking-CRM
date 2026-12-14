import { PRODUCT_NAME } from '@/shared/lib/brand';
import type { Email } from '@/shared/lib/email/send-email';
import { ROLE_LABELS, type MemberRole } from '@/shared/lib/security/permissions';

import { INVITE_DAYS } from '../use-cases/invite-member';

/** To the person invited: who asked, for which practice and role, and the link. */
export function inviteEmail(invite: {
  to: string;
  practiceName: string;
  inviter: string;
  role: MemberRole;
  link: string;
}): Email {
  return {
    to: invite.to,
    subject: `Join ${invite.practiceName} on ${PRODUCT_NAME}`,
    text: [
      'Hello,',
      '',
      `${invite.inviter} has invited you to join ${invite.practiceName} on ${PRODUCT_NAME} as ${ROLE_LABELS[invite.role].toLowerCase()}.`,
      '',
      `Open this link within ${INVITE_DAYS} days to sign in or create your account:`,
      invite.link,
      '',
      "If you weren't expecting this, you can ignore this email.",
      '',
      `The ${PRODUCT_NAME} team`,
    ].join('\n'),
  };
}
