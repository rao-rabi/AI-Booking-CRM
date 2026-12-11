import { sql } from 'drizzle-orm';
import { check, integer, jsonb, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core';

import { createdAt, id, type WeeklyHours } from './columns';
import { workspaces } from './workspaces';

const workspaceId = () =>
  uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' });

export const staff = pgTable(
  'staff',
  {
    id: id(),
    workspaceId: workspaceId(),
    name: text('name').notNull(),
    colour: text('colour').notNull(),
    workingHours: jsonb('working_hours').$type<WeeklyHours>().notNull(),
    createdAt: createdAt(),
  },
  // (workspace_id, id) lets bookings require staff from their own workspace.
  (t) => [unique().on(t.workspaceId, t.id)],
);

export const services = pgTable(
  'services',
  {
    id: id(),
    workspaceId: workspaceId(),
    name: text('name').notNull(),
    durationMin: integer('duration_min').notNull(),
    bufferMin: integer('buffer_min').notNull().default(0),
    pricePence: integer('price_pence').notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    unique().on(t.workspaceId, t.id),
    check('services_duration_positive', sql`${t.durationMin} > 0`),
    check('services_buffer_not_negative', sql`${t.bufferMin} >= 0`),
    check('services_price_not_negative', sql`${t.pricePence} >= 0`),
  ],
);
