import { getInbox, InboxScreen } from '@/features/inbox';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

type Props = { searchParams: Promise<{ m?: string | string[] }> };

export default async function InboxPage({ searchParams }: Props) {
  const { m } = await searchParams;
  const [inbox, { timeZone }] = await Promise.all([
    getInbox(typeof m === 'string' ? m : undefined),
    requireMember().then(getWorkspaceSummary),
  ]);
  return <InboxScreen {...inbox} timeZone={timeZone} />;
}
