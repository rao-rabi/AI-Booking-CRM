import { and, asc, eq } from 'drizzle-orm';

import { getDb } from '@/shared/lib/db/db';
import { services, staff, workspaces } from '@/shared/lib/db/schema';

/** What the public page may show: no patient data, nothing internal. */
export async function loadPublicPractice(slug: string) {
  const db = getDb();
  const [practice] = await db
    .select({ id: workspaces.id, name: workspaces.name, timeZone: workspaces.timezone })
    .from(workspaces)
    // A practice that has switched online booking off has no public page at all.
    .where(and(eq(workspaces.slug, slug), eq(workspaces.bookingEnabled, true)));
  if (!practice) return null;
  const [treatments, clinicians] = await Promise.all([
    db
      .select({
        id: services.id,
        name: services.name,
        durationMin: services.durationMin,
        pricePence: services.pricePence,
      })
      .from(services)
      .where(eq(services.workspaceId, practice.id))
      .orderBy(asc(services.name)),
    db
      .select({ id: staff.id, name: staff.name, role: staff.role, gdcNumber: staff.gdcNumber })
      .from(staff)
      .where(eq(staff.workspaceId, practice.id))
      .orderBy(asc(staff.name)),
  ]);
  return { ...practice, treatments, clinicians };
}
export type PublicPractice = NonNullable<Awaited<ReturnType<typeof loadPublicPractice>>>;
