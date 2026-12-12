import { sql } from 'drizzle-orm';
import {
  check,
  foreignKey,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

import { services, staff } from './catalogue';
import { createdAt, id } from './columns';
import { customers } from './customers';
import { workspaces } from './workspaces';

export const bookingStatus = pgEnum('booking_status', [
  'pending',
  'confirmed',
  'completed',
  'no_show',
  'cancelled',
]);

// Double booking is prevented by an exclusion constraint in migration 0001,
// which Drizzle cannot express.
export const bookings = pgTable(
  'bookings',
  {
    id: id(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    customerId: uuid('customer_id').notNull(),
    staffId: uuid('staff_id').notNull(),
    serviceId: uuid('service_id').notNull(),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
    status: bookingStatus('status').notNull().default('pending'),
    // SHA-256 of the emailed confirmation token; the token itself is never stored.
    confirmTokenHash: text('confirm_token_hash').unique(),
    createdAt: createdAt(),
  },
  (t) => [
    // Composite keys stop a booking from pointing at another workspace's records.
    foreignKey({
      columns: [t.workspaceId, t.customerId],
      foreignColumns: [customers.workspaceId, customers.id],
    }),
    foreignKey({
      columns: [t.workspaceId, t.staffId],
      foreignColumns: [staff.workspaceId, staff.id],
    }),
    foreignKey({
      columns: [t.workspaceId, t.serviceId],
      foreignColumns: [services.workspaceId, services.id],
    }),
    check('bookings_ends_after_starts', sql`${t.endsAt} > ${t.startsAt}`),
    index('bookings_workspace_starts_at_idx').on(t.workspaceId, t.startsAt),
  ],
);
