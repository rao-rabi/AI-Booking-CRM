import { foreignKey, index, pgEnum, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { createdAt, id } from './columns';
import { customers } from './customers';
import { workspaces } from './workspaces';

export const messageDirection = pgEnum('message_direction', ['inbound', 'outbound']);
// 'web' = the "Message the practice" form on the public booking page; replies go by email.
export const messageChannel = pgEnum('message_channel', ['email', 'whatsapp', 'web']);
export const messageStatus = pgEnum('message_status', [
  'received',
  'draft',
  'approved',
  'sent',
  'failed',
  // An inbound message someone has dealt with, so it leaves the Inbox.
  'handled',
]);

export const messages = pgTable(
  'messages',
  {
    id: id(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    // Empty until an inbound message is matched to a customer.
    customerId: uuid('customer_id'),
    direction: messageDirection('direction').notNull(),
    channel: messageChannel('channel').notNull(),
    body: text('body').notNull(),
    status: messageStatus('status').notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    foreignKey({
      columns: [t.workspaceId, t.customerId],
      foreignColumns: [customers.workspaceId, customers.id],
    }),
    index('messages_workspace_created_at_idx').on(t.workspaceId, t.createdAt),
  ],
);
