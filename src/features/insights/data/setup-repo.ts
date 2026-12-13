import { eq, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { workspaces } from '@/shared/lib/db/schema';

export type SetupProgress = {
  clinicians: number;
  treatments: number;
  patients: number;
  bookingPage: boolean;
};

const countIn = (table: string, workspaceId: string) =>
  sql<number>`(select count(*) from ${sql.raw(table)} t where t.workspace_id = ${workspaceId})::int`;

/** What a new practice has set up so far, in one read. */
export async function loadSetupProgress(tx: Tx, workspaceId: string): Promise<SetupProgress> {
  const [row] = await tx
    .select({
      clinicians: countIn('staff', workspaceId),
      treatments: countIn('services', workspaceId),
      patients: countIn('customers', workspaceId),
      bookingPage: sql<boolean>`${workspaces.slug} is not null and ${workspaces.bookingEnabled}`,
    })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId));
  return row ?? { clinicians: 0, treatments: 0, patients: 0, bookingPage: false };
}
