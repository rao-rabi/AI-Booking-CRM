import { sql } from 'drizzle-orm';
import { check, foreignKey, index, pgEnum, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { services, staff } from './catalogue';
import { createdAt, id } from './columns';
import { customers } from './customers';
import { workspaces } from './workspaces';

export const partOfDay = pgEnum('part_of_day', ['any', 'morning', 'afternoon']);
export const waitlistStatus = pgEnum('waitlist_status', ['waiting', 'booked', 'removed']);

/** Patients who want an earlier appointment, so a cancelled slot can be offered straight on. */
export const waitlistEntries = pgTable(
  'waitlist_entries',
  {
    id: id(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    customerId: uuid('customer_id').notNull(),
    serviceId: uuid('service_id')
      .notNull()
      .references(() => services.id, { onDelete: 'cascade' }),
    // Empty means any clinician will do.
    staffId: uuid('staff_id').references(() => staff.id, { onDelete: 'set null' }),
    partOfDay: partOfDay('part_of_day').notNull().default('any'),
    note: text('note').notNull().default(''),
    status: waitlistStatus('status').notNull().default('waiting'),
    createdAt: createdAt(),
  },
  (t) => [
    foreignKey({
      columns: [t.workspaceId, t.customerId],
      foreignColumns: [customers.workspaceId, customers.id],
    }).onDelete('cascade'),
    index('waitlist_entries_workspace_status_idx').on(t.workspaceId, t.status, t.createdAt),
    check('waitlist_entries_note_length', sql`char_length(${t.note}) <= 200`),
  ],
);
