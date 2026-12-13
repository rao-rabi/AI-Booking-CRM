import { and, asc, count, eq, sql, type SQL } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { patientMatches } from '@/shared/lib/db/patient-match';
import { customers } from '@/shared/lib/db/schema';

import { lastVisitSql, nextVisitSql, VIEW_FILTERS, type PatientView } from './patient-filters';
import type { PatientRow } from './patient-repo';

export const PAGE_SIZE = 25;

export const PATIENT_SORTS = ['name', 'last', 'next'] as const;
export type PatientSort = (typeof PATIENT_SORTS)[number];
export type SortDirection = 'asc' | 'desc';

export type ListQuery = {
  q: string;
  view: PatientView;
  sort: PatientSort;
  dir: SortDirection;
  page: number;
};

const SORT_COLUMNS: Record<PatientSort, SQL> = {
  name: sql`${customers.name}`,
  last: lastVisitSql,
  next: nextVisitSql,
};

const toDate = (value: unknown) => (value ? new Date(value as string) : null);

// Patients never seen, or with nothing booked, go last whichever way the list is sorted.
function orderBy({ sort, dir }: ListQuery): SQL[] {
  const column = SORT_COLUMNS[sort];
  const direction = dir === 'asc' ? sql`asc` : sql`desc`;
  return [sql`${column} ${direction} nulls last`, asc(customers.name)];
}

/** One page of patients in one view, optionally narrowed by a name, phone or email search. */
export async function listPatients(tx: Tx, workspaceId: string, query: ListQuery) {
  const where = and(
    eq(customers.workspaceId, workspaceId),
    VIEW_FILTERS[query.view],
    query.q ? patientMatches(query.q) : undefined,
  );
  const [rows, [total]] = await Promise.all([
    tx
      .select({
        id: customers.id,
        name: customers.name,
        phone: customers.phone,
        email: customers.email,
        patientType: customers.patientType,
        lastVisit: lastVisitSql.mapWith(toDate),
        nextVisit: nextVisitSql.mapWith(toDate),
        allergyCount: sql<number>`(select count(*) from allergies a
          where a.customer_id = ${sql.raw('"customers"."id"')})::int`,
        dueRecall: sql<boolean>`coalesce(${VIEW_FILTERS.recall}, false)`,
        missed: sql<boolean>`coalesce(${VIEW_FILTERS.missed}, false)`,
        archived: sql<boolean>`${VIEW_FILTERS.archived}`,
      })
      .from(customers)
      .where(where)
      .orderBy(...orderBy(query))
      .limit(PAGE_SIZE)
      .offset(query.page * PAGE_SIZE),
    tx.select({ total: count() }).from(customers).where(where),
  ]);
  return { rows: rows satisfies PatientRow[], total: total?.total ?? 0 };
}
