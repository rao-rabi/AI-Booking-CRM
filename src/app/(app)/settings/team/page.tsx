import type { Metadata } from 'next';

import { getTeamAccess, SettingsPage, TeamAccess } from '@/features/settings';

export const metadata: Metadata = { title: 'Team & access' };

export default async function TeamSettingsPage() {
  const access = await getTeamAccess();
  return (
    <SettingsPage href="/settings/team" canEdit={access.canEdit} bare>
      <TeamAccess {...access} />
    </SettingsPage>
  );
}
