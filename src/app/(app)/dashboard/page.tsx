import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

export default async function DashboardPage() {
  const member = await requireMember();
  const workspace = await getWorkspaceSummary(member);
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: workspace.timeZone,
  }).format(new Date());

  return (
    <section className="flex flex-col gap-1">
      <p className="text-sm text-muted-foreground">{today}</p>
      <h2 className="text-2xl font-semibold tracking-tight">Good to see you</h2>
      <p className="text-sm text-muted-foreground">{workspace.name}</p>
    </section>
  );
}
