import { getInbox, InboxScreen } from '@/features/inbox';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

type Props = { searchParams: Promise<{ m?: string | string[] }> };

export default async function InboxPage({ searchParams }: Props) {
  const { m } = await searchParams;
  const { timeZone, name } = await requireMember().then(getWorkspaceSummary);
  const inbox = await getInbox(typeof m === 'string' ? m : undefined, timeZone);
  return <InboxScreen {...inbox} timeZone={timeZone} practice={name} />;
}
