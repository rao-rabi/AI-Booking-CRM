import { eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { workspaces } from '@/shared/lib/db/schema';
import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

import type { PracticeDetails } from './practice-details';

export async function loadPracticeSettings(tx: Tx, workspaceId: string) {
  const [row] = await tx
    .select({
      name: workspaces.name,
      addressLine1: workspaces.addressLine1,
      addressLine2: workspaces.addressLine2,
      town: workspaces.town,
      postcode: workspaces.postcode,
      phone: workspaces.phone,
      email: workspaces.email,
      website: workspaces.website,
      slug: workspaces.slug,
      bookingEnabled: workspaces.bookingEnabled,
      openingHours: workspaces.openingHours,
    })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId));
  return row ?? null;
}

export type PracticeSettings = NonNullable<Awaited<ReturnType<typeof loadPracticeSettings>>>;

const save = async (tx: Tx, workspaceId: string, change: Partial<typeof workspaces.$inferInsert>) =>
  (
    await tx
      .update(workspaces)
      .set(change)
      .where(eq(workspaces.id, workspaceId))
      .returning({ id: workspaces.id })
  ).length > 0;

export const savePracticeDetails = (tx: Tx, workspaceId: string, details: PracticeDetails) =>
  save(tx, workspaceId, details);

export const saveOpeningHours = (tx: Tx, workspaceId: string, openingHours: WeeklyHours) =>
  save(tx, workspaceId, { openingHours });
