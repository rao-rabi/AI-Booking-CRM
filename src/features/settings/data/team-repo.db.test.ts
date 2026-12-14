import { describe, expect, test } from 'vitest';

import { addMember, createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';

import { countOwners, deleteMember, findMember, listTeam, setRole } from './team-repo';

describe('the practice team', () => {
  test('lists, promotes and removes people in one practice only', async () => {
    await inRollback(async (tx) => {
      const p = await createPractice(tx, 'Team practice');
      await addMember(tx, p.workspaceId, 'owner');
      const nurseId = await addMember(tx, p.workspaceId, 'nurse');
      const other = await createPractice(tx, 'Other team');
      await addMember(tx, other.workspaceId, 'owner');

      const team = await listTeam(tx, p.workspaceId);
      expect(team.map((m) => m.role).sort()).toEqual(['nurse', 'owner']);
      const nurse = team.find((m) => m.userId === nurseId)!;
      expect(nurse.email).toBe(`${nurseId}@example.com`);

      await setRole(tx, p.workspaceId, nurse.id, 'owner');
      expect(await countOwners(tx, p.workspaceId)).toBe(2);
      // A member id from this practice does nothing when aimed at another.
      await deleteMember(tx, other.workspaceId, nurse.id);
      expect(await findMember(tx, p.workspaceId, nurse.id)).not.toBeNull();
      await deleteMember(tx, p.workspaceId, nurse.id);
      expect(await findMember(tx, p.workspaceId, nurse.id)).toBeNull();
    });
  });
});
