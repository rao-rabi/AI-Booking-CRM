import { sql } from 'drizzle-orm';
import { check, customType, foreignKey, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { PHOTO_MAX_BYTES } from '../../images/limits';
import { staff } from './catalogue';

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });

// Small, so they live beside the data they belong to and fall under the same RLS.
export const staffPhotos = pgTable(
  'staff_photos',
  {
    staffId: uuid('staff_id').primaryKey(),
    workspaceId: uuid('workspace_id').notNull(),
    contentType: text('content_type').notNull(),
    bytes: bytea('bytes').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      columns: [t.workspaceId, t.staffId],
      foreignColumns: [staff.workspaceId, staff.id],
    }).onDelete('cascade'),
    check('staff_photos_type', sql`${t.contentType} in ('image/jpeg', 'image/png', 'image/webp')`),
    check(
      'staff_photos_size',
      sql`octet_length(${t.bytes}) <= ${sql.raw(String(PHOTO_MAX_BYTES))}`,
    ),
  ],
);
