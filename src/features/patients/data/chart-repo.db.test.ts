import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback } from '@/shared/lib/db/testing/test-db';

import { addChartEntry, addTreatment, loadChart } from './chart-repo';
import { loadMedicalRecord } from './medical-repo';

describe('tooth chart and treatment notes', () => {
  test('records findings and treatments, logging each change', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Chart log');
      const userId = await addMember(tx, p.workspaceId);

      await withRls(tx, userId, async (rls) => {
        await addChartEntry(rls, p.workspaceId, p.customerId, {
          tooth: 16,
          condition: 'caries',
          note: '',
        });
        await addTreatment(rls, p.workspaceId, p.customerId, {
          treatedOn: '2026-06-01',
          description: 'UR6 filling',
          staffId: p.staffId,
        });
      });

      const chart = await loadChart(tx, p.workspaceId, p.customerId);
      const { access } = await loadMedicalRecord(tx, p.workspaceId, p.customerId);
      expect(chart.entries.map((e) => e.tooth)).toEqual([16]);
      expect(chart.treatments[0]?.description).toBe('UR6 filling');
      expect(access.map((e) => e.record).sort()).toEqual([
        'tooth_chart_entries',
        'treatment_records',
      ]);
    });
  });

  test('rejects teeth that do not exist in the adult FDI chart', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Chart teeth');

      const code = await errorCode(tx, (sp) =>
        addChartEntry(sp, p.workspaceId, p.customerId, {
          tooth: 19,
          condition: 'filled',
          note: '',
        }),
      );

      expect(code).toBe('23514');
    });
  });

  test("another practice can neither read nor add to a patient's chart", async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Chart owner');
      await addChartEntry(tx, p.workspaceId, p.customerId, {
        tooth: 21,
        condition: 'crown',
        note: '',
      });
      const other = await createPractice(tx, 'Chart outsider');
      const outsiderId = await addMember(tx, other.workspaceId);

      const seen = await withRls(tx, outsiderId, (rls) =>
        loadChart(rls, p.workspaceId, p.customerId),
      );
      const write = await withRls(tx, outsiderId, (rls) =>
        errorCode(rls, (sp) =>
          addChartEntry(sp, p.workspaceId, p.customerId, {
            tooth: 11,
            condition: 'missing',
            note: '',
          }),
        ),
      );

      expect(seen.entries).toEqual([]);
      expect(write).toBe('42501');
    });
  });
});
