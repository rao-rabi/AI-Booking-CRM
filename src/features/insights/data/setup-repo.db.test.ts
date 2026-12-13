import { describe, expect, it } from 'vitest';

import { createPractice } from '@/shared/lib/db/testing/fixtures';
import { inRollback } from '@/shared/lib/db/testing/test-db';

import { loadSetupProgress } from './setup-repo';

describe('setup progress', () => {
  it('counts only the practice’s own clinicians, treatments and patients', async () => {
    await inRollback(async (tx) => {
      const ours = await createPractice(tx, 'Ours');
      await createPractice(tx, 'Theirs');
      const progress = await loadSetupProgress(tx, ours.workspaceId);
      expect(progress).toEqual({ clinicians: 1, treatments: 1, patients: 1, bookingPage: false });
    });
  });
});
