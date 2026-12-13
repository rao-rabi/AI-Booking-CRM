import type { MemberRole } from '@/shared/lib/security/permissions';
import { and, desc, eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { allergies, medicalProfiles, members, recordAccessLog } from '@/shared/lib/db/schema';

export type MedicalProfile = {
  conditions: string;
  medications: string;
  notes: string;
  updatedAt: Date | null;
};
export type Severity = 'mild' | 'moderate' | 'severe';
export type Allergy = { id: string; substance: string; reaction: string; severity: Severity };
export type AccessEntry = {
  id: string;
  userId: string | null;
  /** Null for the system, or for someone who has since left the practice. */
  role: MemberRole | null;
  action: string;
  record: string;
  at: Date;
};

const ACCESS_LIMIT = 100;

const EMPTY_PROFILE: MedicalProfile = {
  conditions: '',
  medications: '',
  notes: '',
  updatedAt: null,
};
const of = (workspaceId: string, customerId: string) => ({ workspaceId, customerId });

/** The medical history, allergies and recent access log for one patient. */
export async function loadMedicalRecord(tx: Tx, workspaceId: string, customerId: string) {
  const mine = <T extends typeof allergies | typeof medicalProfiles | typeof recordAccessLog>(
    t: T,
  ) => and(eq(t.workspaceId, workspaceId), eq(t.customerId, customerId));
  const [[profile], allergyRows, access] = await Promise.all([
    tx
      .select({
        conditions: medicalProfiles.conditions,
        medications: medicalProfiles.medications,
        notes: medicalProfiles.notes,
        updatedAt: medicalProfiles.updatedAt,
      })
      .from(medicalProfiles)
      .where(mine(medicalProfiles)),
    tx
      .select({
        id: allergies.id,
        substance: allergies.substance,
        reaction: allergies.reaction,
        severity: allergies.severity,
      })
      .from(allergies)
      .where(mine(allergies))
      .orderBy(desc(allergies.createdAt)),
    tx
      .select({
        id: recordAccessLog.id,
        userId: recordAccessLog.userId,
        role: members.role,
        action: recordAccessLog.action,
        record: recordAccessLog.record,
        at: recordAccessLog.at,
      })
      .from(recordAccessLog)
      .leftJoin(
        members,
        and(
          eq(members.workspaceId, recordAccessLog.workspaceId),
          eq(members.userId, recordAccessLog.userId),
        ),
      )
      .where(mine(recordAccessLog))
      .orderBy(desc(recordAccessLog.at))
      .limit(ACCESS_LIMIT),
  ]);
  return {
    profile: profile ?? EMPTY_PROFILE,
    allergies: allergyRows as Allergy[],
    access: access as AccessEntry[],
  };
}

/** Every opening of a medical record is logged, as UK GDPR expects for health data. */
export async function logView(tx: Tx, workspaceId: string, customerId: string, userId: string) {
  await tx
    .insert(recordAccessLog)
    .values({ ...of(workspaceId, customerId), userId, action: 'view', record: 'medical_record' });
}

export async function saveProfile(
  tx: Tx,
  workspaceId: string,
  customerId: string,
  fields: Omit<MedicalProfile, 'updatedAt'>,
) {
  await tx
    .insert(medicalProfiles)
    .values({ ...of(workspaceId, customerId), ...fields })
    .onConflictDoUpdate({
      target: [medicalProfiles.workspaceId, medicalProfiles.customerId],
      set: { ...fields, updatedAt: new Date() },
    });
}

export async function addAllergy(
  tx: Tx,
  workspaceId: string,
  customerId: string,
  allergy: Omit<Allergy, 'id'>,
) {
  await tx.insert(allergies).values({ ...of(workspaceId, customerId), ...allergy });
}

/** True when the allergy existed on this patient's record. */
export async function removeAllergy(tx: Tx, workspaceId: string, customerId: string, id: string) {
  const removed = await tx
    .delete(allergies)
    .where(
      and(
        eq(allergies.workspaceId, workspaceId),
        eq(allergies.customerId, customerId),
        eq(allergies.id, id),
      ),
    )
    .returning({ id: allergies.id });
  return removed.length === 1;
}
