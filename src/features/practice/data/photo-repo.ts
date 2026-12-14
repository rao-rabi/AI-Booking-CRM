import { and, eq } from 'drizzle-orm';

import type { Db, Tx } from '@/shared/lib/db/client';
import { staffPhotos } from '@/shared/lib/db/schema';
import type { ImageType } from '@/shared/lib/images/image-type';

/** Adds or replaces a clinician's photo. RLS lets only the practice owner write. */
export async function savePhoto(
  tx: Tx,
  workspaceId: string,
  staffId: string,
  photo: { contentType: ImageType; bytes: Buffer },
) {
  await tx
    .insert(staffPhotos)
    .values({ workspaceId, staffId, ...photo })
    .onConflictDoUpdate({
      target: staffPhotos.staffId,
      set: { ...photo, updatedAt: new Date() },
    });
}

export async function removePhoto(tx: Tx, workspaceId: string, staffId: string) {
  await tx
    .delete(staffPhotos)
    .where(and(eq(staffPhotos.workspaceId, workspaceId), eq(staffPhotos.staffId, staffId)));
}

/** For the public booking page: a clinician's portrait is not private. */
export async function loadPhoto(db: Db | Tx, staffId: string) {
  const [photo] = await db
    .select({ contentType: staffPhotos.contentType, bytes: staffPhotos.bytes })
    .from(staffPhotos)
    .where(eq(staffPhotos.staffId, staffId));
  return photo ?? null;
}
