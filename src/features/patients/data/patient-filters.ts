import { sql, type SQL } from 'drizzle-orm';

/** The practice default: months after the last attended visit before a routine check-up. */
export const RECALL_MONTHS = 6;

export const PATIENT_VIEWS = ['all', 'recall', 'upcoming', 'missed', 'archived'] as const;
export type PatientView = (typeof PATIENT_VIEWS)[number];

// Qualified by hand: in a single-table select Drizzle leaves columns unqualified, which
// inside these subqueries would bind to the inner table instead of the patient.
const patientId = sql.raw('"customers"."id"');

export const lastVisitSql = sql<Date | null>`(select max(b.starts_at) from bookings b
  where b.customer_id = ${patientId} and b.status = 'completed')`;

export const nextVisitSql = sql<Date | null>`(select min(b.starts_at) from bookings b
  where b.customer_id = ${patientId} and b.starts_at > now()
    and b.status in ('pending', 'confirmed'))`;

const lastOutcomeSql = sql`(select b.status from bookings b
  where b.customer_id = ${patientId} and b.starts_at < now() and b.status <> 'cancelled'
  order by b.starts_at desc limit 1)`;

const upcomingSql = sql`${nextVisitSql} is not null`;

/** The patient's own recall interval, or the practice default when the clinician set none. */
const recallMonthsSql = sql`coalesce("customers"."recall_months", ${sql.raw(String(RECALL_MONTHS))})`;

/** When the next routine check-up falls due: the last attended visit plus the interval. */
export const recallDueSql = sql<Date | null>`(${lastVisitSql} + make_interval(months => ${recallMonthsSql}))`;

/** Past their recall date, with nothing booked. */
const dueRecallSql = sql`(${recallDueSql} < now() and ${nextVisitSql} is null)`;

/** Failed to attend their last appointment and not rebooked since: the front desk's call list. */
const missedSql = sql`(${lastOutcomeSql} = 'no_show' and ${nextVisitSql} is null)`;

/** Archived patients drop out of every working list; their records are kept. */
export const activeSql = sql`"customers"."archived_at" is null`;
const active = (condition: SQL) => sql`(${activeSql} and ${condition})`;

export const VIEW_FILTERS: Record<PatientView, SQL> = {
  all: activeSql,
  recall: active(dueRecallSql),
  upcoming: active(upcomingSql),
  missed: active(missedSql),
  archived: sql`"customers"."archived_at" is not null`,
};
