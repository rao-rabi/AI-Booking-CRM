import { and, asc, eq, gte, lt, ne, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { bookings, customers, services, staff } from '@/shared/lib/db/schema';
import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

export type DailyRow = {
  day: string;
  booked: number;
  attended: number;
  missed: number;
  cancelled: number;
  revenuePence: number;
};
export type ServiceRevenue = { name: string; revenuePence: number; count: number };
export type StaffLoad = {
  id: string;
  name: string;
  colour: string;
  workingHours: WeeklyHours;
  bookedMin: number;
};

// The day is the first column. Grouping by position, because the bound time zone makes
// Postgres treat a repeated expression as a different one.
const byFirstColumn = sql`1`;

type Range = { from: Date; to: Date; timeZone: string };

/** Appointments and revenue per local day. Revenue counts attended appointments at list price. */
export async function loadDaily(tx: Tx, workspaceId: string, range: Range): Promise<DailyRow[]> {
  const day = sql<string>`to_char(${bookings.startsAt} at time zone ${range.timeZone}, 'YYYY-MM-DD')`;
  const count = (status: string) =>
    sql<number>`count(*) filter (where ${bookings.status} = ${status})::int`;
  return tx
    .select({
      day,
      booked: sql<number>`count(*) filter (where ${bookings.status} <> 'cancelled')::int`,
      attended: count('completed'),
      missed: count('no_show'),
      cancelled: count('cancelled'),
      revenuePence: sql<number>`coalesce(sum(${services.pricePence}) filter (where ${bookings.status} = 'completed'), 0)::int`,
    })
    .from(bookings)
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .where(
      and(
        eq(bookings.workspaceId, workspaceId),
        gte(bookings.startsAt, range.from),
        lt(bookings.startsAt, range.to),
      ),
    )
    .groupBy(byFirstColumn)
    .orderBy(byFirstColumn);
}

/** New patients per local day, by the date they were added. */
export async function loadNewPatients(tx: Tx, workspaceId: string, range: Range) {
  const day = sql<string>`to_char(${customers.createdAt} at time zone ${range.timeZone}, 'YYYY-MM-DD')`;
  return tx
    .select({ day, count: sql<number>`count(*)::int` })
    .from(customers)
    .where(
      and(
        eq(customers.workspaceId, workspaceId),
        gte(customers.createdAt, range.from),
        lt(customers.createdAt, range.to),
      ),
    )
    .groupBy(byFirstColumn);
}

/** Attended revenue per treatment over the period. */
export async function loadServiceRevenue(
  tx: Tx,
  workspaceId: string,
  range: Range,
): Promise<ServiceRevenue[]> {
  const revenue = sql<number>`coalesce(sum(${services.pricePence}), 0)::int`;
  return tx
    .select({ name: services.name, revenuePence: revenue, count: sql<number>`count(*)::int` })
    .from(bookings)
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .where(
      and(
        eq(bookings.workspaceId, workspaceId),
        eq(bookings.status, 'completed'),
        gte(bookings.startsAt, range.from),
        lt(bookings.startsAt, range.to),
      ),
    )
    .groupBy(services.name)
    .orderBy(sql`${revenue} desc`);
}

/** Booked minutes per clinician, to compare against the hours they work. */
export async function loadStaffLoad(
  tx: Tx,
  workspaceId: string,
  range: Range,
): Promise<StaffLoad[]> {
  const minutes = sql<number>`coalesce(sum(extract(epoch from ${bookings.endsAt} - ${bookings.startsAt}) / 60) filter (where ${bookings.id} is not null), 0)::int`;
  return tx
    .select({
      id: staff.id,
      name: staff.name,
      colour: staff.colour,
      workingHours: staff.workingHours,
      bookedMin: minutes,
    })
    .from(staff)
    .leftJoin(
      bookings,
      and(
        eq(bookings.staffId, staff.id),
        ne(bookings.status, 'cancelled'),
        gte(bookings.startsAt, range.from),
        lt(bookings.startsAt, range.to),
      ),
    )
    .where(eq(staff.workspaceId, workspaceId))
    .groupBy(staff.id)
    .orderBy(asc(staff.createdAt));
}
