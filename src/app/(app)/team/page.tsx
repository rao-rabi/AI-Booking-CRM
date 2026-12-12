import { getTeam, TeamList } from '@/features/practice';

export default async function TeamPage() {
  return <TeamList {...await getTeam()} />;
}
