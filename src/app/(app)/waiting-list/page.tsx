import { getWaitlist, WaitlistScreen } from '@/features/waitlist';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

type Props = { searchParams: Promise<{ patient?: string }> };

export default async function WaitingListPage({ searchParams }: Props) {
  const member = await requireMember();
  const [{ timeZone }, { patient }] = await Promise.all([
    getWorkspaceSummary(member),
    searchParams,
  ]);
  const view = await getWaitlist(patient, timeZone);
  return <WaitlistScreen {...view} timeZone={timeZone} />;
}
