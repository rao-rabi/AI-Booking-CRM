import { getDb } from '@/shared/lib/db/db';
import { sendEmail } from '@/shared/lib/email/send-email';

import { listAdminEmails } from '../data/admin-emails-repo';
import { newRequestEmail } from '../data/emails';

type Applicant = { fullName: string; practiceName: string; email: string };

/** Emails every platform admin about a new request. Run after the response, never before it. */
export async function notifyNewRequest(applicant: Applicant): Promise<void> {
  const admins = await listAdminEmails(getDb());
  await Promise.all(admins.map((admin) => sendEmail(newRequestEmail(admin, applicant))));
}
