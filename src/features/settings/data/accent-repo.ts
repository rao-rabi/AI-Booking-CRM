import { eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { workspaces, type Accent } from '@/shared/lib/db/schema';

export async function loadAccent(tx: Tx, workspaceId: string): Promise<Accent> {
  const [row] = await tx
    .select({ accent: workspaces.accent })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId));
  return row?.accent ?? 'teal';
}

/** True when the row was changed; RLS hides it from anyone but an owner. */
export async function saveAccent(tx: Tx, workspaceId: string, accent: Accent): Promise<boolean> {
  const updated = await tx
    .update(workspaces)
    .set({ accent })
    .where(eq(workspaces.id, workspaceId))
    .returning({ id: workspaces.id });
  return updated.length === 1;
}
