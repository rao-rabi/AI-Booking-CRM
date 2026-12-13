import { getDb } from '@/shared/lib/db/db';
import { sendEmail } from '@/shared/lib/email/send-email';

import { accountExists } from '../data/account-repo';
import { lockedEmail } from '../data/locked-email';

/** Emails the holder of a locked account; nothing goes to an address nobody signed up with. */
export async function alertLocked(email: string): Promise<void> {
  if (await accountExists(getDb(), email)) await sendEmail(lockedEmail(email));
}
