import { sql } from 'drizzle-orm';
import { pgTable, text, unique, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { createdAt, id } from './columns';
import { workspaces } from './workspaces';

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
    createdAt: createdAt(),
  },
  (t) => [
    unique().on(t.workspaceId, t.id),
    // Phones are stored in E.164; emails may arrive in any case.
    uniqueIndex('customers_workspace_phone_key').on(t.workspaceId, t.phone),
    uniqueIndex('customers_workspace_email_key').on(t.workspaceId, sql`lower(${t.email})`),
  ],
);
