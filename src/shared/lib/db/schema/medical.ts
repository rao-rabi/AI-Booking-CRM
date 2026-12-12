import { sql } from 'drizzle-orm';
import {
  check,
  date,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

import { staff } from './catalogue';
import { createdAt, id } from './columns';
import { customers } from './customers';
import { workspaces } from './workspaces';

// Medical data is special-category data under UK GDPR. Every change is logged by
// database triggers and every read by the app (migration 0006).

const workspaceId = () =>
  uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' });

export const medicalProfiles = pgTable(
  'medical_profiles',
  {
    id: id(),
    workspaceId: workspaceId(),
    customerId: uuid('customer_id').notNull(),
    conditions: text('conditions').notNull().default(''),
    medications: text('medications').notNull().default(''),
    notes: text('notes').notNull().default(''),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique().on(t.workspaceId, t.customerId),
    foreignKey({
      columns: [t.workspaceId, t.customerId],
      foreignColumns: [customers.workspaceId, customers.id],
    }),
  ],
);

export const allergySeverity = pgEnum('allergy_severity', ['mild', 'moderate', 'severe']);

export const allergies = pgTable(
  'allergies',
  {
    id: id(),
    workspaceId: workspaceId(),
    customerId: uuid('customer_id').notNull(),
    substance: text('substance').notNull(),
    reaction: text('reaction').notNull().default(''),
    severity: allergySeverity('severity').notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index('allergies_customer_idx').on(t.workspaceId, t.customerId),
    foreignKey({
      columns: [t.workspaceId, t.customerId],
      foreignColumns: [customers.workspaceId, customers.id],
    }),
  ],
);

export const recordAction = pgEnum('record_action', ['view', 'create', 'update', 'delete']);

/** Who opened or changed a patient's medical record, and when. Append-only. */
export const recordAccessLog = pgTable(
  'record_access_log',
  {
    id: id(),
    workspaceId: workspaceId(),
    customerId: uuid('customer_id').notNull(),
    userId: uuid('user_id').default(sql`auth.uid()`),
    action: recordAction('action').notNull(),
    record: text('record').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('record_access_log_customer_idx').on(t.workspaceId, t.customerId, t.at)],
);

export const toothCondition = pgEnum('tooth_condition', [
  'caries',
  'filled',
  'crown',
  'root_canal',
  'implant',
  'bridge',
  'missing',
  'extract',
]);

/** One finding on one tooth. Teeth are stored in FDI notation and shown in Palmer. */
export const toothChartEntries = pgTable(
  'tooth_chart_entries',
  {
    id: id(),
    workspaceId: workspaceId(),
    customerId: uuid('customer_id').notNull(),
    tooth: integer('tooth').notNull(),
    condition: toothCondition('condition').notNull(),
    note: text('note').notNull().default(''),
    createdAt: createdAt(),
  },
  (t) => [
    index('tooth_chart_customer_idx').on(t.workspaceId, t.customerId),
    foreignKey({
      columns: [t.workspaceId, t.customerId],
      foreignColumns: [customers.workspaceId, customers.id],
    }),
    // Adult teeth: quadrants 1 to 4, positions 1 to 8.
    check(
      'tooth_chart_fdi_adult',
      sql`${t.tooth} / 10 between 1 and 4 and ${t.tooth} % 10 between 1 and 8`,
    ),
  ],
);

export const treatmentRecords = pgTable(
  'treatment_records',
  {
    id: id(),
    workspaceId: workspaceId(),
    customerId: uuid('customer_id').notNull(),
    staffId: uuid('staff_id'),
    treatedOn: date('treated_on').notNull(),
    description: text('description').notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index('treatment_records_customer_idx').on(t.workspaceId, t.customerId),
    foreignKey({
      columns: [t.workspaceId, t.customerId],
      foreignColumns: [customers.workspaceId, customers.id],
    }),
    foreignKey({
      columns: [t.workspaceId, t.staffId],
      foreignColumns: [staff.workspaceId, staff.id],
    }),
  ],
);
