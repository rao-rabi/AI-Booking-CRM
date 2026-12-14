import { PRODUCT_NAME } from '@/shared/lib/brand';
import type { Email } from '@/shared/lib/email/send-email';
import { appUrl } from '@/shared/lib/url/app-url';

type Applicant = { fullName: string; practiceName: string; email: string };

const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName;

/** To the applicant: their practice is ready. */
export function approvedEmail(applicant: Applicant): Email {
  return {
    to: applicant.email,
    subject: `${applicant.practiceName} is ready on ${PRODUCT_NAME}`,
    text: [
      `Hi ${firstName(applicant.fullName)},`,
      '',
      `Good news: we've approved ${applicant.practiceName}. Sign in to set up your opening hours, team and treatments:`,
      `${appUrl()}/sign-in`,
      '',
      `The ${PRODUCT_NAME} team`,
    ].join('\n'),
  };
}

/** To the applicant: not this time, and why. */
export function rejectedEmail(applicant: Applicant, note: string): Email {
  return {
    to: applicant.email,
    subject: `Your ${PRODUCT_NAME} request for ${applicant.practiceName}`,
    text: [
      `Hi ${firstName(applicant.fullName)},`,
      '',
      `Thank you for your interest in ${PRODUCT_NAME}. We couldn't approve ${applicant.practiceName} this time:`,
      '',
      note,
      '',
      'Reply to this email if you have any questions.',
      '',
      `The ${PRODUCT_NAME} team`,
    ].join('\n'),
  };
}

/** To each platform admin: someone is waiting. Only what is needed to decide. */
export function newRequestEmail(adminEmail: string, applicant: Applicant): Email {
  return {
    to: adminEmail,
    subject: `New practice request: ${applicant.practiceName}`,
    text: [
      `${applicant.fullName} (${applicant.email}) asked to bring ${applicant.practiceName} to ${PRODUCT_NAME}.`,
      '',
      `Review it: ${appUrl()}/admin`,
    ].join('\n'),
  };
}
