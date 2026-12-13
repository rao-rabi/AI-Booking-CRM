import { and, asc, eq, isNull, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { customers } from '@/shared/lib/db/schema';

import { activeSql, lastVisitSql, nextVisitSql, recallDueSql } from './patient-filters';
import type { PatientType } from './patient-repo';

export type RecallRow = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  patientType: PatientType;
  recallMonths: number | null;
  lastVisit: Date;
  recallDue: Date;
};

/** How far ahead the list looks, so the front desk can book before patients fall overdue. */
const LOOKAHEAD_DAYS = 60;

const toDate = (value: unknown) => new Date(value as string);

/** Patients seen before, with nothing booked, whose check-up is due now or soon: soonest first. */
export async function listRecalls(tx: Tx, workspaceId: string): Promise<RecallRow[]> {
  const rows = await tx
    .select({
      id: customers.id,
      name: customers.name,
      phone: customers.phone,
      email: customers.email,
      patientType: customers.patientType,
      recallMonths: customers.recallMonths,
      lastVisit: lastVisitSql,
      recallDue: recallDueSql,
    })
    .from(customers)
    .where(
      and(
        eq(customers.workspaceId, workspaceId),
        activeSql,
        isNull(nextVisitSql),
        sql`${recallDueSql} < now() + make_interval(days => ${sql.raw(String(LOOKAHEAD_DAYS))})`,
      ),
    )
    .orderBy(asc(recallDueSql), asc(customers.name))
    .limit(300);
  return rows.map((row) => ({
    ...row,
    lastVisit: toDate(row.lastVisit),
    recallDue: toDate(row.recallDue),
  }));
}
