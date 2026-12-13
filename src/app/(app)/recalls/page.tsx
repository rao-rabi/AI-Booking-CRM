import { getRecalls, RecallsScreen } from '@/features/patients';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

export default async function RecallsPage() {
  const member = await requireMember();
  const [{ timeZone }, groups] = await Promise.all([getWorkspaceSummary(member), getRecalls()]);
  return <RecallsScreen groups={groups} now={new Date()} timeZone={timeZone} />;
}
