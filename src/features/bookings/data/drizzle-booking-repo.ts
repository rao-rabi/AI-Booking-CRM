import { and, eq, gt, lt, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { hasPgCode, PG_EXCLUSION_VIOLATION } from '@/shared/lib/db/errors';
import { bookings, idempotencyKeys } from '@/shared/lib/db/schema';
import { addMinutes } from '@/shared/lib/time/zoned';

import { BookingClashError, type BookingRepo, type BookingResult } from './booking-repo';
import { loadSchedule } from './load-schedule';

export const PENDING_HOLD_MIN = 15;
const KEY_LIFETIME_MIN = 24 * 60;

/** Runs a write in a savepoint, so a rejected clash leaves the transaction usable. */
async function translateClash<T>(tx: Tx, write: (sp: Tx) => Promise<T>): Promise<T> {
  try {
    return await tx.transaction(write);
  } catch (error) {
    if (hasPgCode(error, PG_EXCLUSION_VIOLATION)) throw new BookingClashError();
    throw error;
  }
}

/** Every query also filters by workspace, on top of row level security. */
export function createBookingRepo(tx: Tx, workspaceId: string): BookingRepo {
  const own = (id: string) => and(eq(bookings.id, id), eq(bookings.workspaceId, workspaceId));
  const ownKey = (key: string) =>
    and(eq(idempotencyKeys.workspaceId, workspaceId), eq(idempotencyKeys.key, key));

  return {
    loadSchedule: (query) => loadSchedule(tx, workspaceId, query),
    findBooking: async (id) => {
      const [booking] = await tx
        .select({
          id: bookings.id,
          staffId: bookings.staffId,
          serviceId: bookings.serviceId,
          startsAt: bookings.startsAt,
          status: bookings.status,
        })
        .from(bookings)
        .where(own(id));
      return booking ?? null;
    },
    insertBooking: async (booking) => {
      const [row] = await translateClash(tx, (sp) =>
        sp
          .insert(bookings)
          .values({ ...booking, workspaceId })
          .returning({ id: bookings.id }),
      );
      return row!.id;
    },
    rescheduleBooking: async (id, change) => {
      await translateClash(tx, (sp) => sp.update(bookings).set(change).where(own(id)));
    },
    setStatus: async (id, status) => {
      await tx.update(bookings).set({ status }).where(own(id));
    },
    expireStalePending: async (staffId, now) => {
      await tx
        .update(bookings)
        .set({ status: 'cancelled' })
        .where(
          and(
            eq(bookings.workspaceId, workspaceId),
            eq(bookings.staffId, staffId),
            eq(bookings.status, 'pending'),
            lt(bookings.createdAt, addMinutes(now, -PENDING_HOLD_MIN)),
          ),
        );
    },
    claimIdempotencyKey: async (key) => {
      await tx
        .delete(idempotencyKeys)
        .where(and(ownKey(key), lt(idempotencyKeys.expiresAt, sql`now()`)));
      const claimed = await tx
        .insert(idempotencyKeys)
        .values({ key, workspaceId, expiresAt: addMinutes(new Date(), KEY_LIFETIME_MIN) })
        .onConflictDoNothing()
        .returning({ key: idempotencyKeys.key });
      return claimed.length > 0;
    },
    findIdempotentResult: async (key) => {
      const [row] = await tx
        .select({ result: idempotencyKeys.result })
        .from(idempotencyKeys)
        .where(and(ownKey(key), gt(idempotencyKeys.expiresAt, sql`now()`)));
      return (row?.result as BookingResult | null | undefined) ?? null;
    },
    saveIdempotentResult: async (key, result) => {
      await tx.update(idempotencyKeys).set({ result }).where(ownKey(key));
    },
  };
}
