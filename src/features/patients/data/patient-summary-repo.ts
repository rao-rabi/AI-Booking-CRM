import { and, eq, sql, type SQL } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { customers } from '@/shared/lib/db/schema';

import { VIEW_FILTERS, type PatientView } from './patient-filters';
import type { PatientType } from './patient-repo';

export type PatientSummary = {
  newThisMonth: number;
  views: Record<PatientView, number>;
  types: Record<PatientType, number>;
};

const countWhere = (condition: SQL | undefined) =>
  sql<number>`count(*) filter (where ${condition})`.mapWith(Number);

/** Head counts for the summary cards and tabs, from one pass over the practice's patients. */
export async function loadPatientSummary(
  tx: Tx,
  workspaceId: string,
  timeZone: string,
): Promise<PatientSummary> {
  // The calendar month in the practice's time zone, not the server's.
  const monthStart = sql`date_trunc('month', now() at time zone ${timeZone}) at time zone ${timeZone}`;
  const [row] = await tx
    .select({
      all: countWhere(VIEW_FILTERS.all),
      archived: countWhere(VIEW_FILTERS.archived),
      newThisMonth: countWhere(and(VIEW_FILTERS.all, sql`${customers.createdAt} >= ${monthStart}`)),
      recall: countWhere(VIEW_FILTERS.recall),
      upcoming: countWhere(VIEW_FILTERS.upcoming),
      missed: countWhere(VIEW_FILTERS.missed),
      nhs: countWhere(and(VIEW_FILTERS.all, eq(customers.patientType, 'nhs'))),
      private: countWhere(and(VIEW_FILTERS.all, eq(customers.patientType, 'private'))),
      plan: countWhere(and(VIEW_FILTERS.all, eq(customers.patientType, 'plan'))),
    })
    .from(customers)
    .where(eq(customers.workspaceId, workspaceId));
  const n = (key: keyof NonNullable<typeof row>) => row?.[key] ?? 0;
  return {
    newThisMonth: n('newThisMonth'),
    views: {
      all: n('all'),
      recall: n('recall'),
      upcoming: n('upcoming'),
      missed: n('missed'),
      archived: n('archived'),
    },
    types: { nhs: n('nhs'), private: n('private'), plan: n('plan') },
  };
}
