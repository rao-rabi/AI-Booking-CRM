import { eq } from 'drizzle-orm';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { workspaces } from '@/shared/lib/db/schema';
import { requireMember } from '@/shared/lib/security/require-member';

export default async function TodayPage() {
  const member = await requireMember();
  const [workspace] = await withRls(getDb(), member.userId, (tx) =>
    tx
      .select({ name: workspaces.name, timezone: workspaces.timezone })
      .from(workspaces)
      .where(eq(workspaces.id, member.workspaceId)),
  );
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: workspace?.timezone,
  }).format(new Date());

  return (
    <section>
      <p className="text-sm text-pencil">{workspace?.name}</p>
      <h1 className="font-display text-4xl text-ink">{today}</h1>
    </section>
  );
}
