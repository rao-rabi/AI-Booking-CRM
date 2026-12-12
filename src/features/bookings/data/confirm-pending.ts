import { and, eq, gt } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { bookings } from '@/shared/lib/db/schema';
import { addMinutes } from '@/shared/lib/time/zoned';

import { PENDING_HOLD_MIN } from './drizzle-booking-repo';

/**
 * Confirms the pending booking a token belongs to, if its hold has not run out. The hash
 * is cleared so a link works once.
 */
export async function confirmByTokenHash(tx: Tx, tokenHash: string, now: Date) {
  const [booking] = await tx
    .update(bookings)
    .set({ status: 'confirmed', confirmTokenHash: null })
    .where(
      and(
        eq(bookings.confirmTokenHash, tokenHash),
        eq(bookings.status, 'pending'),
        gt(bookings.createdAt, addMinutes(now, -PENDING_HOLD_MIN)),
      ),
    )
    .returning({ workspaceId: bookings.workspaceId, startsAt: bookings.startsAt });
  return booking ?? null;
}
