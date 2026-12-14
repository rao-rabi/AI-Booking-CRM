import { PRODUCT_NAME } from '@/shared/lib/brand';
import type { Email } from '@/shared/lib/email/send-email';
import { appUrl } from '@/shared/lib/url/app-url';

/** To the account holder: someone kept getting their password wrong, so sign-in is paused. */
export function lockedEmail(to: string): Email {
  return {
    to,
    subject: `We paused sign-ins to your ${PRODUCT_NAME} account`,
    text: [
      'Hello,',
      '',
      'Someone entered the wrong password for this account several times, so we have paused sign-ins for up to an hour to keep your practice’s records safe.',
      '',
      'If it was you, wait a little and try again. If it was not, nobody got in, but please tell the practice owner and choose a new, longer password when you next sign in:',
      `${appUrl()}/sign-in`,
      '',
      `The ${PRODUCT_NAME} team`,
    ].join('\n'),
  };
}
