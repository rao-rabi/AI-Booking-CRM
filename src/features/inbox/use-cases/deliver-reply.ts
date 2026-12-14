import type { Email, EmailResult } from '@/shared/lib/email/send-email';

import type { QueuedReply } from '../data/reply-repo';

type Deps = {
  load: () => Promise<QueuedReply | null>;
  send: (email: Email) => Promise<EmailResult>;
  mark: (status: 'sent' | 'failed') => Promise<void>;
};

export type DeliveryOutcome = 'sent' | 'failed' | 'not_sent';

/** Builds the email from the approved text. A service message, so it says how to opt out. */
export function replyEmail(reply: QueuedReply & { to: string }): Email {
  return {
    to: reply.to,
    subject: `A reply from ${reply.practiceName}`,
    text: [
      reply.body,
      '',
      reply.practiceName,
      'To stop non-essential messages from us, reply to this email with STOP.',
    ].join('\n'),
  };
}

/**
 * Emails a reply a person approved. With no address or no email service the reply stays
 * approved, so nobody is told it went when it did not.
 */
export async function deliverReply(deps: Deps): Promise<DeliveryOutcome> {
  const reply = await deps.load();
  if (!reply?.to) return 'not_sent';
  const result = await deps.send(replyEmail({ ...reply, to: reply.to }));
  if (!result.sent && result.reason === 'not_configured') return 'not_sent';
  const status = result.sent ? 'sent' : 'failed';
  await deps.mark(status);
  return status;
}
