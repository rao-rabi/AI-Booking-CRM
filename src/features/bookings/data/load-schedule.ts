import { and, eq, gt, lt, ne } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { bookings, services, staff, workspaces } from '@/shared/lib/db/schema';
import { addMinutes } from '@/shared/lib/time/zoned';

import type { BookingRepo } from './booking-repo';

type Query = Parameters<BookingRepo['loadSchedule']>[0];

/** The day around a booking time: practice hours, the staff member's hours and their bookings. */
export async function loadSchedule(tx: Tx, workspaceId: string, query: Query) {
  const [[workspace], [member], [service]] = await Promise.all([
    tx
      .select({ timeZone: workspaces.timezone, openingHours: workspaces.openingHours })
      .from(workspaces)
      .where(eq(workspaces.id, workspaceId)),
    tx
      .select({ id: staff.id, workingHours: staff.workingHours })
      .from(staff)
      .where(and(eq(staff.id, query.staffId), eq(staff.workspaceId, workspaceId))),
    tx
      .select({ durationMin: services.durationMin, bufferMin: services.bufferMin })
      .from(services)
      .where(and(eq(services.id, query.serviceId), eq(services.workspaceId, workspaceId))),
  ]);
  if (!workspace || !member || !service) return null;

  const busy = await tx
    .select({
      staffId: bookings.staffId,
      startsAt: bookings.startsAt,
      endsAt: bookings.endsAt,
      bufferMin: services.bufferMin,
    })
    .from(bookings)
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .where(
      and(
        eq(bookings.workspaceId, workspaceId),
        eq(bookings.staffId, query.staffId),
        ne(bookings.status, 'cancelled'),
        query.excludeBookingId ? ne(bookings.id, query.excludeBookingId) : undefined,
        gt(bookings.endsAt, addMinutes(query.around, -24 * 60)),
        lt(bookings.startsAt, addMinutes(query.around, 24 * 60)),
      ),
    );

  return { service, schedule: { ...workspace, staff: [member], bookings: busy } };
}
