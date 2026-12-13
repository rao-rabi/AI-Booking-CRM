import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requirePlatformAdmin } from '@/shared/lib/security/require-platform-admin';

import { listRequests } from '../data/requests-repo';

const statusSchema = z.enum(['pending', 'approved', 'rejected']).catch('pending');

/** Practice requests in one state, read as the signed-in platform admin. */
export async function getRequests(rawStatus: unknown) {
  const admin = await requirePlatformAdmin();
  const status = statusSchema.parse(rawStatus);
  const requests = await withRls(getDb(), admin.userId, (tx) => listRequests(tx, status));
  return { status, requests };
}
