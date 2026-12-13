import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadSetupProgress } from '../data/setup-repo';
import { setupSteps } from '../use-cases/setup-steps';

/** The new-practice checklist, or null once everything on it is done. */
export async function getSetupSteps() {
  const member = await requireMember();
  const progress = await withRls(getDb(), member.userId, (tx) =>
    loadSetupProgress(tx, member.workspaceId),
  );
  const steps = setupSteps(progress);
  return steps.every((step) => step.done) ? null : steps;
}
