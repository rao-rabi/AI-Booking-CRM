import { eq } from 'drizzle-orm';

import type { Db } from '@/shared/lib/db/client';
import {
  allergies,
  bookings,
  customers,
  medicalProfiles,
  members,
  messages,
  services,
  staff,
  staffPhotos,
  toothChartEntries,
  treatmentRecords,
  waitlistEntries,
  workspaces,
} from '@/shared/lib/db/schema';
import { addMinutes } from '@/shared/lib/time/zoned';

import {
  ALLERGIES,
  CHART_ENTRIES,
  MEDICAL_PROFILES,
  PATIENT_DETAILS,
  TREATMENTS,
} from '../data/medical';
import { INBOUND_MESSAGES, SENT_MESSAGES } from '../data/messages';
import { WAITLIST } from '../data/waitlist';
import { CUSTOMERS, DEMO_WORKSPACE_ID, PRACTICE, SERVICES, STAFF } from '../data/practice';
import { planLapsed, withCancellations, withMissed } from './plan-patients';
import { planHistory, planWeek } from './plan-week';

/**
 * Rebuilds the demo practice from scratch in one transaction, so visitors never
 * see a half-reset demo. Runs with the server connection: it is a system job.
 */
export type DemoPhoto = { staffId: string; bytes: Buffer };

export async function resetDemo(
  db: Db,
  ownerId: string,
  now: Date,
  photos: DemoPhoto[] = [],
): Promise<{ bookings: number }> {
  const week = withCancellations(
    withMissed([...planLapsed(now), ...planHistory(now), ...planWeek(now)], now),
    now,
  );

  await db.transaction(async (tx) => {
    // Deleting the workspace cascades to everything in it.
    await tx.delete(workspaces).where(eq(workspaces.id, DEMO_WORKSPACE_ID));
    await tx.insert(workspaces).values(PRACTICE);

    const workspaceId = DEMO_WORKSPACE_ID;
    const inWorkspace = <T extends object>(rows: T[]) =>
      rows.map((row) => ({ ...row, workspaceId }));
    await tx.insert(members).values({ workspaceId, userId: ownerId, role: 'owner' });
    await tx.insert(staff).values(inWorkspace(STAFF));
    if (photos.length > 0) {
      await tx
        .insert(staffPhotos)
        .values(photos.map((photo) => ({ ...photo, workspaceId, contentType: 'image/webp' })));
    }
    await tx.insert(services).values(inWorkspace(SERVICES));
    await tx.insert(customers).values(
      inWorkspace(
        CUSTOMERS.map(({ joinedDaysAgo, ...patient }, i) => ({
          ...patient,
          ...PATIENT_DETAILS[i],
          createdAt: addMinutes(now, -joinedDaysAgo * 24 * 60),
        })),
      ),
    );
    await tx.insert(medicalProfiles).values(inWorkspace(MEDICAL_PROFILES));
    await tx.insert(allergies).values(inWorkspace(ALLERGIES));
    await tx.insert(toothChartEntries).values(inWorkspace(CHART_ENTRIES));
    await tx
      .insert(treatmentRecords)
      .values(inWorkspace(TREATMENTS.map((t) => ({ ...t, staffId: STAFF[0]!.id }))));
    await tx.insert(bookings).values(
      week.map(({ staffId, customerId, serviceId, startsAt, endsAt, status }) => ({
        workspaceId,
        staffId,
        customerId,
        serviceId,
        startsAt,
        endsAt,
        status,
      })),
    );
    await tx.insert(waitlistEntries).values(
      WAITLIST.map(({ daysAgo, ...entry }) => ({
        ...entry,
        workspaceId,
        createdAt: addMinutes(now, -daysAgo * 24 * 60),
      })),
    );
    await tx.insert(messages).values([
      ...INBOUND_MESSAGES.map(({ minutesAgo, ...message }) => ({
        ...message,
        workspaceId,
        direction: 'inbound' as const,
        status: 'received' as const,
        createdAt: addMinutes(now, -minutesAgo),
      })),
      ...SENT_MESSAGES.map(({ daysAgo, ...message }) => ({
        ...message,
        workspaceId,
        direction: 'outbound' as const,
        status: 'sent' as const,
        createdAt: addMinutes(now, -daysAgo * 24 * 60),
      })),
    ]);
  });

  return { bookings: week.length };
}
