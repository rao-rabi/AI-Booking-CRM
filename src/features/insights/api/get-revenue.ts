import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import type { SignedInMember } from '@/shared/lib/security/membership';

import { loadDaily } from '../data/insights-repo';

export async function getRevenuePenceForMember(
  member: SignedInMember,
  range: Parameters<typeof loadDaily>[2],
): Promise<number> {
  const daily = await withRls(getDb(), member.userId, (tx) =>
    loadDaily(tx, member.workspaceId, range),
  );
  return daily.reduce((total, day) => total + day.revenuePence, 0);
}
