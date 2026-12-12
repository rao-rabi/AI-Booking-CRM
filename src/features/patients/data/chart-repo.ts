import { and, asc, desc, eq } from 'drizzle-orm';

import type { Tx } from '@/shared/lib/db/client';
import { staff, toothChartEntries, treatmentRecords } from '@/shared/lib/db/schema';

import type { Condition } from './tooth-chart';

export type ChartEntry = {
  id: string;
  tooth: number;
  condition: Condition;
  note: string;
  createdAt: Date;
};
export type Treatment = {
  id: string;
  treatedOn: string;
  description: string;
  staffId: string | null;
};
export type Clinician = { id: string; name: string };

/** The tooth chart (newest first), treatment notes and the practice's clinicians. */
export async function loadChart(tx: Tx, workspaceId: string, customerId: string) {
  const [entries, treatments, clinicians] = await Promise.all([
    tx
      .select({
        id: toothChartEntries.id,
        tooth: toothChartEntries.tooth,
        condition: toothChartEntries.condition,
        note: toothChartEntries.note,
        createdAt: toothChartEntries.createdAt,
      })
      .from(toothChartEntries)
      .where(
        and(
          eq(toothChartEntries.workspaceId, workspaceId),
          eq(toothChartEntries.customerId, customerId),
        ),
      )
      .orderBy(desc(toothChartEntries.createdAt)),
    tx
      .select({
        id: treatmentRecords.id,
        treatedOn: treatmentRecords.treatedOn,
        description: treatmentRecords.description,
        staffId: treatmentRecords.staffId,
      })
      .from(treatmentRecords)
      .where(
        and(
          eq(treatmentRecords.workspaceId, workspaceId),
          eq(treatmentRecords.customerId, customerId),
        ),
      )
      .orderBy(desc(treatmentRecords.treatedOn), desc(treatmentRecords.createdAt)),
    tx
      .select({ id: staff.id, name: staff.name })
      .from(staff)
      .where(eq(staff.workspaceId, workspaceId))
      .orderBy(asc(staff.createdAt)),
  ]);
  return {
    entries: entries satisfies ChartEntry[],
    treatments: treatments satisfies Treatment[],
    clinicians,
  };
}

export async function addChartEntry(
  tx: Tx,
  workspaceId: string,
  customerId: string,
  entry: Pick<ChartEntry, 'tooth' | 'condition' | 'note'>,
) {
  await tx.insert(toothChartEntries).values({ workspaceId, customerId, ...entry });
}

export async function addTreatment(
  tx: Tx,
  workspaceId: string,
  customerId: string,
  treatment: Omit<Treatment, 'id'>,
) {
  await tx.insert(treatmentRecords).values({ workspaceId, customerId, ...treatment });
}
