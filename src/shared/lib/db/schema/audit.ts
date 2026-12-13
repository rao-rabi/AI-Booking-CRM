import { index, integer, jsonb, pgEnum, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { authUsers } from 'drizzle-orm/supabase';

import { createdAt, id } from './columns';
import { workspaces } from './workspaces';

export const aiFeature = pgEnum('ai_feature', [
  'inbox',
  'reply_draft',
  'command_bar',
  'daily_brief',
]);
export const aiDecision = pgEnum('ai_decision', ['pending', 'accepted', 'discarded', 'failed']);

export const aiEvents = pgTable(
  'ai_events',
  {
    id: id(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').references(() => authUsers.id, { onDelete: 'set null' }),
    feature: aiFeature('feature').notNull(),
    input: jsonb('input').notNull(),
    output: jsonb('output'),
    model: text('model').notNull(),
    inputTokens: integer('input_tokens').notNull().default(0),
    outputTokens: integer('output_tokens').notNull().default(0),
    decision: aiDecision('decision').notNull().default('pending'),
    createdAt: createdAt(),
  },
  (t) => [index('ai_events_workspace_created_at_idx').on(t.workspaceId, t.createdAt)],
);

export const securityEventType = pgEnum('security_event_type', [
  'sign_in_failed',
  'sign_in_blocked',
  'rate_limited',
  'bad_signature',
  'bot_check_failed',
  'account_locked',
]);

export const securityEvents = pgTable(
  'security_events',
  {
    id: id(),
    // Empty for events before sign-in, such as a blocked password attempt.
    workspaceId: uuid('workspace_id').references(() => workspaces.id, { onDelete: 'cascade' }),
    type: securityEventType('type').notNull(),
    ipHash: text('ip_hash'),
    userId: uuid('user_id').references(() => authUsers.id, { onDelete: 'set null' }),
    detail: jsonb('detail'),
    createdAt: createdAt(),
  },
  (t) => [index('security_events_created_at_idx').on(t.createdAt)],
);
