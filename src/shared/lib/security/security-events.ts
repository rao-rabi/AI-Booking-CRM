import { getDb } from '../db/db';
import { securityEvents } from '../db/schema';

export type SecurityEvent = typeof securityEvents.$inferInsert;

/** Written with the server connection: users can neither read nor alter this log. */
export async function logSecurityEvent(event: SecurityEvent): Promise<void> {
  await getDb().insert(securityEvents).values(event);
}
