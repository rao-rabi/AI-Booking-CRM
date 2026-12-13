import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback } from '@/shared/lib/db/testing/test-db';

import { addChartEntry, loadChart } from './chart-repo';
import { addAllergy, loadMedicalRecord, saveProfile } from './medical-repo';

describe('clinical records by role', () => {
  test('reception sees allergy alerts but no medical history or tooth chart', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Roles read');
      const nurse = await addMember(tx, p.workspaceId, 'nurse');
      const reception = await addMember(tx, p.workspaceId, 'receptionist');

      await withRls(tx, nurse, async (rls) => {
        await saveProfile(rls, p.workspaceId, p.customerId, {
          conditions: 'Diabetes',
          medications: 'Metformin',
          notes: '',
        });
        await addAllergy(rls, p.workspaceId, p.customerId, {
          substance: 'Penicillin',
          reaction: 'Rash',
          severity: 'severe',
        });
        await addChartEntry(rls, p.workspaceId, p.customerId, {
          tooth: 16,
          condition: 'filled',
          note: '',
        });
      });

      const seen = await withRls(tx, reception, async (rls) => ({
        record: await loadMedicalRecord(rls, p.workspaceId, p.customerId),
        chart: await loadChart(rls, p.workspaceId, p.customerId),
      }));
      expect(seen.record.allergies.map((a) => a.substance)).toEqual(['Penicillin']);
      expect(seen.record.profile.conditions).toBe('');
      expect(seen.chart.entries).toEqual([]);
    });
  });

  test('reception cannot change medical records, even by going round the app', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Roles write');
      const reception = await addMember(tx, p.workspaceId, 'receptionist');

      const codes = await withRls(tx, reception, async (rls) => [
        await errorCode(rls, (sp) =>
          addAllergy(sp, p.workspaceId, p.customerId, {
            substance: 'Latex',
            reaction: '',
            severity: 'mild',
          }),
        ),
        await errorCode(rls, (sp) =>
          saveProfile(sp, p.workspaceId, p.customerId, {
            conditions: 'Made up',
            medications: '',
            notes: '',
          }),
        ),
      ]);
      expect(codes).toEqual(['42501', '42501']);
    });
  });
});
