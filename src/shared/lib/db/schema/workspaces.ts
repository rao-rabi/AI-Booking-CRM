import { sql } from 'drizzle-orm';
import { check, jsonb, pgEnum, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core';
import { authUsers } from 'drizzle-orm/supabase';

import { createdAt, id, type WeeklyHours } from './columns';

/** Contrast-checked accent presets; the CSS for each lives in globals.css. */
export const ACCENTS = ['teal', 'blue', 'indigo', 'rose', 'amber', 'slate'] as const;
export type Accent = (typeof ACCENTS)[number];

export const workspaces = pgTable(
  'workspaces',
  {
    id: id(),
    name: text('name').notNull(),
    timezone: text('timezone').notNull().default('Europe/London'),
    openingHours: jsonb('opening_hours').$type<WeeklyHours>().notNull(),
    accent: text('accent').$type<Accent>().notNull().default('teal'),
    createdAt: createdAt(),
  },
  () => [
    check(
      'workspaces_accent_preset',
      sql.raw(`accent in (${ACCENTS.map((a) => `'${a}'`).join(', ')})`),
    ),
  ],
);

export const memberRole = pgEnum('member_role', ['owner', 'staff']);

export const members = pgTable(
  'members',
  {
    id: id(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    role: memberRole('role').notNull(),
    createdAt: createdAt(),
  },
  (t) => [unique().on(t.workspaceId, t.userId)],
);
