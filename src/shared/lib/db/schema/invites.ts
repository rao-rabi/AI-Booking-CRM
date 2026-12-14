import { sql } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { createdAt, id } from './columns';
import { memberRole, workspaces } from './workspaces';

/**
 * An owner's invitation for one email address to join with one role. Only a hash of the
 * link's token is kept, so a leaked database row cannot be used to join.
 */
export const invites = pgTable(
  'invites',
  {
    id: id(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    role: memberRole('role').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    invitedBy: uuid('invited_by').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    acceptedAt: timestamp('accepted_at', { withTimezone: true }),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    index('invites_workspace_idx').on(t.workspaceId),
    // Owners are made by promotion, never by a link that could be forwarded.
    check('invites_not_owner', sql`${t.role} <> 'owner'`),
    check('invites_email_lower', sql`${t.email} = lower(${t.email})`),
  ],
);
