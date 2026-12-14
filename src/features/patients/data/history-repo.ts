import { and, desc, eq, sql } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { bookings, messages, services, staff } from '@/shared/lib/db/schema';

export type Visit = {
  id: string;
  startsAt: Date;
  endsAt: Date;
  status: 'pending' | 'confirmed' | 'completed' | 'no_show' | 'cancelled';
  service: string;
  clinician: string;
};

export type MessageEntry = {
  id: string;
  at: Date;
  direction: 'inbound' | 'outbound';
  channel: 'email' | 'whatsapp' | 'web';
  preview: string;
};

// Enough for years of visits; the timeline is a record, not an archive export.
const LIMIT = 200;
const PREVIEW_CHARS = 180;

/** A patient's appointments and messages, newest first, for the History timeline. */
export async function loadHistory(tx: Tx, workspaceId: string, customerId: string) {
  const [visits, sent] = await Promise.all([
    tx
      .select({
        id: bookings.id,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        status: bookings.status,
        service: services.name,
        clinician: staff.name,
      })
      .from(bookings)
      .innerJoin(services, eq(services.id, bookings.serviceId))
      .innerJoin(staff, eq(staff.id, bookings.staffId))
      .where(and(eq(bookings.workspaceId, workspaceId), eq(bookings.customerId, customerId)))
      .orderBy(desc(bookings.startsAt))
      .limit(LIMIT),
    tx
      .select({
        id: messages.id,
        at: messages.createdAt,
        direction: messages.direction,
        channel: messages.channel,
        // Only the start of the message ever leaves the database for the timeline.
        preview: sql<string>`left(${messages.body}, ${PREVIEW_CHARS})`,
      })
      .from(messages)
      .where(and(eq(messages.workspaceId, workspaceId), eq(messages.customerId, customerId)))
      .orderBy(desc(messages.createdAt))
      .limit(LIMIT),
  ]);
  return { visits: visits satisfies Visit[], messages: sent satisfies MessageEntry[] };
}
