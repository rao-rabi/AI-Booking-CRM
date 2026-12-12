import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadChart } from '../data/chart-repo';
import { loadMedicalRecord, logView } from '../data/medical-repo';
import { listPatients, loadPatientDetails } from '../data/patient-repo';
import { openPatientRecord } from '../use-cases/open-patient-record';

const listParams = z.object({
  q: z.string().max(100).catch(''),
  page: z.coerce.number().int().min(0).max(10_000).catch(0),
});

/** A page of the patient list, read as the signed-in member. */
export async function getPatients(raw: { q?: unknown; page?: unknown }) {
  const member = await requireMember();
  const { q, page } = listParams.parse(raw);
  const result = await withRls(getDb(), member.userId, (tx) =>
    listPatients(tx, member.workspaceId, q, page),
  );
  return { ...result, q, page };
}

/** One patient's record. Opening it is logged; null when it isn't this practice's patient. */
export async function getPatientRecord(id: string) {
  const member = await requireMember();
  if (!z.uuid().safeParse(id).success) return null;
  const ws = member.workspaceId;
  const record = await withRls(getDb(), member.userId, (tx) =>
    openPatientRecord({
      loadDetails: () => loadPatientDetails(tx, ws, id),
      logView: () => logView(tx, ws, id, member.userId),
      loadMedical: async () => {
        const [record, chart] = await Promise.all([
          loadMedicalRecord(tx, ws, id),
          loadChart(tx, ws, id),
        ]);
        return { ...record, ...chart };
      },
    }),
  );
  return record && { ...record, viewerId: member.userId };
}
