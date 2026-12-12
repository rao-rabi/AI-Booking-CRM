import { and, asc, eq, gte, lt, ne } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { bookings, customers, services, staff, workspaces } from '@/shared/lib/db/schema';
import type { WeeklyHours } from '@/shared/lib/db/schema/columns';
import { addDays, zonedTime } from '@/shared/lib/time/zoned';

import type { BookingStatus } from './booking-repo';

export type DayStaff = { id: string; name: string; colour: string; workingHours: WeeklyHours };

export type DayBooking = {
  id: string;
  staffId: string;
  customerId: string;
  serviceId: string;
  patientName: string;
  serviceName: string;
  startsAt: Date;
  endsAt: Date;
  bufferMin: number;
  status: BookingStatus;
};

export type DaySchedule = {
  /** The first day loaded; `days` consecutive days follow from it. */
  date: string;
  days: number;
  timeZone: string;
  openingHours: WeeklyHours;
  staff: DayStaff[];
  bookings: DayBooking[];
};

/** Calendar days in the practice's timezone: clinicians and their live appointments. */
export async function loadDaySchedule(
  tx: Tx,
  workspaceId: string,
  date: string,
  days = 1,
): Promise<DaySchedule | null> {
  const [workspace] = await tx
    .select({ timeZone: workspaces.timezone, openingHours: workspaces.openingHours })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId));
  if (!workspace) return null;

  const dayStart = zonedTime(date, '00:00', workspace.timeZone);
  const dayEnd = zonedTime(addDays(date, days), '00:00', workspace.timeZone);
  const [team, day] = await Promise.all([
    tx
      .select({
        id: staff.id,
        name: staff.name,
        colour: staff.colour,
        workingHours: staff.workingHours,
      })
      .from(staff)
      .where(eq(staff.workspaceId, workspaceId))
      .orderBy(asc(staff.createdAt), asc(staff.name)),
    tx
      .select({
        id: bookings.id,
        staffId: bookings.staffId,
        customerId: bookings.customerId,
        serviceId: bookings.serviceId,
        patientName: customers.name,
        serviceName: services.name,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        bufferMin: services.bufferMin,
        status: bookings.status,
      })
      .from(bookings)
      .innerJoin(customers, eq(customers.id, bookings.customerId))
      .innerJoin(services, eq(services.id, bookings.serviceId))
      .where(
        and(
          eq(bookings.workspaceId, workspaceId),
          ne(bookings.status, 'cancelled'),
          gte(bookings.startsAt, dayStart),
          lt(bookings.startsAt, dayEnd),
        ),
      )
      .orderBy(asc(bookings.startsAt)),
  ]);

  return { date, days, ...workspace, staff: team, bookings: day };
}
