import { index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { authUsers } from 'drizzle-orm/supabase';

import { createdAt, id } from './columns';
import { workspaces } from './workspaces';

// These two tables sit above any practice, so unlike the rest they carry no workspace_id.

export const accessRequestStatus = pgEnum('access_request_status', [
  'pending',
  'approved',
  'rejected',
]);

/** Someone who signed up and is waiting for Adnexium Dental CRM to approve their practice. */
export const accessRequests = pgTable(
  'access_requests',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .unique()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    fullName: text('full_name').notNull(),
    practiceName: text('practice_name').notNull(),
    email: text('email').notNull(),
    status: accessRequestStatus('status').notNull().default('pending'),
    // Shown to the applicant when a request is turned down.
    decisionNote: text('decision_note'),
    decidedBy: uuid('decided_by').references(() => authUsers.id, { onDelete: 'set null' }),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
    // The practice created on approval.
    workspaceId: uuid('workspace_id').references(() => workspaces.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [index('access_requests_status_idx').on(t.status, t.createdAt)],
);

/** The people running Adnexium Dental CRM itself, who approve new practices. Granted by command only. */
export const platformAdmins = pgTable('platform_admins', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
  createdAt: createdAt(),
});
