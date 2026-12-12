import { sql } from 'drizzle-orm';
import { check, date, pgEnum, pgTable, text, unique, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { createdAt, id } from './columns';
import { workspaces } from './workspaces';

/** UK practices are often mixed: NHS, private, or on a payment plan. */
export const patientType = pgEnum('patient_type', ['nhs', 'private', 'plan']);

export const customers = pgTable(
  'customers',
  {
    id: id(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    phone: text('phone'),
    email: text('email'),
    notes: text('notes'),
    dateOfBirth: date('date_of_birth'),
    patientType: patientType('patient_type').notNull().default('private'),
    nhsNumber: text('nhs_number'),
    createdAt: createdAt(),
  },
  (t) => [
    unique().on(t.workspaceId, t.id),
    // Phones are stored in E.164; emails may arrive in any case.
    uniqueIndex('customers_workspace_phone_key').on(t.workspaceId, t.phone),
    uniqueIndex('customers_workspace_email_key').on(t.workspaceId, sql`lower(${t.email})`),
    // The check digit is validated in the app; the database keeps the shape honest.
    check('customers_nhs_number_digits', sql`${t.nhsNumber} ~ '^[0-9]{10}$'`),
  ],
);
