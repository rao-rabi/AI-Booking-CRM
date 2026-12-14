import { and, count, eq, gte, lt, ne } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { bookings, customers } from '@/shared/lib/db/schema';

import type { CountMetric } from './question';

type Range = { from: Date; to: Date };

const STATUS = {
  appointments: ne(bookings.status, 'cancelled'),
  cancellations: eq(bookings.status, 'cancelled'),
  missed: eq(bookings.status, 'no_show'),
};

/** One headline figure for a period; plain counts, so nothing is estimated. */
export async function countMetric(tx: Tx, workspaceId: string, metric: CountMetric, range: Range) {
  const [row] =
    metric === 'new_patients'
      ? await tx
          .select({ total: count() })
          .from(customers)
          .where(
            and(
              eq(customers.workspaceId, workspaceId),
              gte(customers.createdAt, range.from),
              lt(customers.createdAt, range.to),
            ),
          )
      : await tx
          .select({ total: count() })
          .from(bookings)
          .where(
            and(
              eq(bookings.workspaceId, workspaceId),
              STATUS[metric],
              gte(bookings.startsAt, range.from),
              lt(bookings.startsAt, range.to),
            ),
          );
  return row?.total ?? 0;
}
