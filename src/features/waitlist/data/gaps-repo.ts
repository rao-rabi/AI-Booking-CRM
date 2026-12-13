import { sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';

const LOOKAHEAD_DAYS = 14;

type GapRow = {
  booking_id: string;
  staff_id: string;
  staff_name: string;
  starts_at: string;
  ends_at: string;
};

/**
 * Cancelled appointments in the next two weeks whose time is still free with that
 * clinician: the slots worth offering to someone on the waiting list.
 */
export async function listGaps(tx: Tx, workspaceId: string) {
  const rows = await tx.execute<GapRow>(sql`
    select distinct on (b.staff_id, b.starts_at)
      b.id as booking_id, b.staff_id, s.name as staff_name, b.starts_at, b.ends_at
    from bookings b
    join staff s on s.id = b.staff_id
    where b.workspace_id = ${workspaceId}
      and b.status = 'cancelled'
      and b.starts_at > now()
      and b.starts_at < now() + make_interval(days => ${sql.raw(String(LOOKAHEAD_DAYS))})
      and not exists (
        select 1 from bookings o
        where o.staff_id = b.staff_id and o.status <> 'cancelled'
          and tstzrange(o.starts_at, o.ends_at) && tstzrange(b.starts_at, b.ends_at)
      )
    order by b.staff_id, b.starts_at
  `);
  return [...rows]
    .map((row) => ({
      bookingId: row.booking_id,
      staffId: row.staff_id,
      staffName: row.staff_name,
      startsAt: new Date(row.starts_at),
      endsAt: new Date(row.ends_at),
    }))
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

/** Which clinicians have done each treatment in the past year, by service id. */
export async function listTreatedBy(tx: Tx, workspaceId: string) {
  const rows = await tx.execute<{ service_id: string; staff_id: string }>(sql`
    select distinct service_id, staff_id from bookings
    where workspace_id = ${workspaceId}
      and status = 'completed'
      and starts_at > now() - interval '1 year'
  `);
  const treatedBy = new Map<string, Set<string>>();
  for (const row of rows) {
    const staff = treatedBy.get(row.service_id) ?? new Set<string>();
    treatedBy.set(row.service_id, staff.add(row.staff_id));
  }
  return treatedBy;
}
