import { sql } from 'drizzle-orm';
import { boolean, check, jsonb, pgEnum, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core';
import { authUsers } from 'drizzle-orm/supabase';

import { createdAt, id, type WeeklyHours } from './columns';

/** Contrast-checked accent presets; the CSS for each lives in globals.css. */
export const ACCENTS = ['teal', 'blue', 'indigo', 'rose', 'amber', 'slate'] as const;
export type Accent = (typeof ACCENTS)[number];

/** NHS patient charges in pence. They change every April and differ by nation. */
export type NhsCharges = { band1: number; band2: number; band3: number; urgent: number };

export const workspaces = pgTable(
  'workspaces',
  {
    id: id(),
    name: text('name').notNull(),
    // The public booking page lives at /book/<slug>. Empty means the practice has no public page.
    slug: text('slug').unique(),
    timezone: text('timezone').notNull().default('Europe/London'),
    openingHours: jsonb('opening_hours').$type<WeeklyHours>().notNull(),
    accent: text('accent').$type<Accent>().notNull().default('teal'),
    nhsCharges: jsonb('nhs_charges').$type<NhsCharges>(),
    // Contact details, shown to patients on the booking page and in emails.
    addressLine1: text('address_line1'),
    addressLine2: text('address_line2'),
    town: text('town'),
    postcode: text('postcode'),
    phone: text('phone'),
    email: text('email'),
    website: text('website'),
    bookingEnabled: boolean('booking_enabled').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [
    check('workspaces_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check(
      'workspaces_accent_preset',
      sql.raw(`accent in (${ACCENTS.map((a) => `'${a}'`).join(', ')})`),
    ),
  ],
);

export const memberRole = pgEnum('member_role', ['owner', 'clinician', 'nurse', 'receptionist']);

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
    // How colleagues see this person, instead of their email address.
    displayName: text('display_name'),
    jobTitle: text('job_title'),
    createdAt: createdAt(),
  },
  (t) => [unique().on(t.workspaceId, t.userId)],
);
