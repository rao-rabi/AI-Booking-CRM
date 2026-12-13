import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { can } from '@/shared/lib/security/permissions';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadChart } from '../data/chart-repo';
import { loadHistory } from '../data/history-repo';
import { loadMedicalRecord, logView } from '../data/medical-repo';
import { PATIENT_VIEWS } from '../data/patient-filters';
import { listPatients, PATIENT_SORTS } from '../data/patient-list-repo';
import { loadPatientDetails } from '../data/patient-repo';
import { loadPatientSummary } from '../data/patient-summary-repo';
import { listRecalls } from '../data/recall-repo';
import { groupRecalls } from '../use-cases/group-recalls';
import { openPatientRecord } from '../use-cases/open-patient-record';

const listParams = z.object({
  q: z.string().max(100).catch(''),
  view: z.enum(PATIENT_VIEWS).catch('all'),
  sort: z.enum(PATIENT_SORTS).catch('name'),
  dir: z.enum(['asc', 'desc']).catch('asc'),
  page: z.coerce.number().int().min(0).max(10_000).catch(0),
});

/** A page of the patient list and the practice's head counts, read as the signed-in member. */
export async function getPatients(raw: Record<string, unknown>, timeZone: string) {
  const member = await requireMember();
  const query = listParams.parse(raw);
  const [list, summary] = await withRls(getDb(), member.userId, (tx) =>
    Promise.all([
      listPatients(tx, member.workspaceId, query),
      loadPatientSummary(tx, member.workspaceId, timeZone),
    ]),
  );
  return { ...list, query, summary };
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
        const [record, chart, history] = await Promise.all([
          loadMedicalRecord(tx, ws, id),
          loadChart(tx, ws, id),
          loadHistory(tx, ws, id),
        ]);
        return { ...record, ...chart, ...history };
      },
    }),
  );
  return (
    record && {
      ...record,
      viewerId: member.userId,
      clinical: can(member.role, 'clinical.read'),
    }
  );
}

/** Patients due a check-up now or soon, grouped by how urgent the call is. */
export async function getRecalls() {
  const member = await requireMember();
  const rows = await withRls(getDb(), member.userId, (tx) => listRecalls(tx, member.workspaceId));
  return groupRecalls(rows, new Date());
}
