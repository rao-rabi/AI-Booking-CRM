import { describe, expect, test } from 'vitest';

import { withRls } from '@/shared/lib/db/rls';
import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { errorCode, inRollback } from '@/shared/lib/db/testing/test-db';

import {
  loadNhsCharges,
  loadServices,
  loadTeam,
  saveNhsCharges,
  saveService,
} from './practice-repo';

const charges = { band1: 2740, band2: 7530, band3: 32670, urgent: 2740 };
const newService = {
  id: null,
  name: 'Implant review',
  durationMin: 30,
  bufferMin: 0,
  pricePence: 6000,
};

describe('practice settings', () => {
  test('an owner can change treatments and NHS charges', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Settings owner');
      const ownerId = await addMember(tx, p.workspaceId, 'owner');

      await withRls(tx, ownerId, async (rls) => {
        await saveService(rls, p.workspaceId, newService);
        expect(await saveNhsCharges(rls, p.workspaceId, charges)).toBe(true);
      });

      expect((await loadServices(tx, p.workspaceId)).map((s) => s.name)).toContain(
        'Implant review',
      );
      expect(await loadNhsCharges(tx, p.workspaceId)).toEqual(charges);
    });
  });

  test('staff can read the team and treatments but change nothing', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Settings staff');
      const staffId = await addMember(tx, p.workspaceId, 'clinician');

      const [team, write, chargesSaved] = await withRls(tx, staffId, async (rls) => [
        await loadTeam(rls, p.workspaceId),
        await errorCode(rls, (sp) => saveService(sp, p.workspaceId, newService)),
        await saveNhsCharges(rls, p.workspaceId, charges),
      ]);

      expect(team).toHaveLength(1);
      expect(write).toBe('42501');
      expect(chargesSaved).toBe(false);
    });
  });

  test("another practice's owner sees and changes nothing", async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Settings target');
      const other = await createPractice(tx, 'Settings outsider');
      const outsiderId = await addMember(tx, other.workspaceId, 'owner');

      const [team, saved] = await withRls(tx, outsiderId, async (rls) => [
        await loadTeam(rls, p.workspaceId),
        await saveService(rls, p.workspaceId, { ...newService, id: p.serviceId }),
      ]);

      expect(team).toEqual([]);
      expect(saved).toBe(false);
    });
  });
});
