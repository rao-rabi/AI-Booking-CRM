import type { MemberRole } from '../../security/permissions';
import { sql } from 'drizzle-orm';

import { customers, members, services, staff, workspaces } from '../schema';
import type { Tx } from './test-db';

const weekdays = { mon: [{ opens: '09:00', closes: '17:00' }] };

/** Creates a workspace with one staff member, one service and one customer. */
export async function createPractice(tx: Tx, name = 'Test practice') {
  const [workspace] = await tx
    .insert(workspaces)
    .values({ name, openingHours: weekdays })
    .returning();
  const workspaceId = workspace!.id;

  const [member] = await tx
    .insert(staff)
    .values({ workspaceId, name: 'Dr Test', colour: '#1c1a17', workingHours: weekdays })
    .returning();
  const [service] = await tx
    .insert(services)
    .values({ workspaceId, name: 'Check-up', durationMin: 30, pricePence: 4500 })
    .returning();
  const [customer] = await tx
    .insert(customers)
    .values({ workspaceId, name: 'Sam Test', phone: '+447700900001', email: 'sam@example.com' })
    .returning();

  return { workspaceId, staffId: member!.id, serviceId: service!.id, customerId: customer!.id };
}

export type Practice = Awaited<ReturnType<typeof createPractice>>;

/** A booking at the given UTC times on 1 June 2026, e.g. at('10:00', '10:30'). */
export function at(practice: Practice, starts: string, ends: string) {
  return {
    ...practice,
    startsAt: new Date(`2026-06-01T${starts}:00Z`),
    endsAt: new Date(`2026-06-01T${ends}:00Z`),
  };
}

/** A signed-up user who belongs to the practice. */
export async function addMember(tx: Tx, workspaceId: string, role: MemberRole = 'clinician') {
  const id = crypto.randomUUID();
  await tx.execute(sql`insert into auth.users (id, email) values (${id}, ${`${id}@example.com`})`);
  await tx.insert(members).values({ workspaceId, userId: id, role });
  return id;
}
