import type { Email } from '@/shared/lib/email/send-email';

type Applicant = { fullName: string; practiceName: string; email: string };

const appUrl = () => process.env.NEXT_PUBLIC_APP_URL ?? '';
const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName;

/** To the applicant: their practice is ready. */
export function approvedEmail(applicant: Applicant): Email {
  return {
    to: applicant.email,
    subject: `${applicant.practiceName} is ready on Dentora`,
    text: [
      `Hi ${firstName(applicant.fullName)},`,
      '',
      `Good news: we've approved ${applicant.practiceName}. Sign in to set up your opening hours, team and treatments:`,
      `${appUrl()}/sign-in`,
      '',
      'The Dentora team',
    ].join('\n'),
  };
}

/** To the applicant: not this time, and why. */
export function rejectedEmail(applicant: Applicant, note: string): Email {
  return {
    to: applicant.email,
    subject: `Your Dentora request for ${applicant.practiceName}`,
    text: [
      `Hi ${firstName(applicant.fullName)},`,
      '',
      `Thank you for your interest in Dentora. We couldn't approve ${applicant.practiceName} this time:`,
      '',
      note,
      '',
      'Reply to this email if you have any questions.',
      '',
      'The Dentora team',
    ].join('\n'),
  };
}

/** To each platform admin: someone is waiting. Only what is needed to decide. */
export function newRequestEmail(adminEmail: string, applicant: Applicant): Email {
  return {
    to: adminEmail,
    subject: `New practice request: ${applicant.practiceName}`,
    text: [
      `${applicant.fullName} (${applicant.email}) asked to bring ${applicant.practiceName} to Dentora.`,
      '',
      `Review it: ${appUrl()}/admin`,
    ].join('\n'),
  };
}
