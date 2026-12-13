import { getTeam, TeamList } from '@/features/practice';
import { requireMember } from '@/shared/lib/security/require-member';
import { localDate, weekdayOf } from '@/shared/lib/time/zoned';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

export default async function TeamPage() {
  const member = await requireMember();
  const [{ timeZone }, team] = await Promise.all([getWorkspaceSummary(member), getTeam()]);
  return <TeamList {...team} today={weekdayOf(localDate(new Date(), timeZone))} />;
}
