import { getDb } from '@/shared/lib/db/db';
import { hashLinkToken, linkTokenPattern } from '@/shared/lib/security/link-token';

import { findOpenInvite } from '../data/invite-repo';

/** The open invite behind a link, or null for anything malformed, used, revoked or expired. */
export async function loadInvite(token: unknown) {
  if (typeof token !== 'string' || !linkTokenPattern.test(token)) return null;
  return findOpenInvite(getDb(), hashLinkToken(token), new Date());
}
