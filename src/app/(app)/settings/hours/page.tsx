import type { Metadata } from 'next';

import { getPracticeSettings, OpeningHoursForm, SettingsPage } from '@/features/settings';

export const metadata: Metadata = { title: 'Opening hours' };

export default async function OpeningHoursPage() {
  const { practice, canEdit } = await getPracticeSettings();
  return (
    <SettingsPage href="/settings/hours" canEdit={canEdit}>
      <OpeningHoursForm hours={practice.openingHours} canEdit={canEdit} />
    </SettingsPage>
  );
}
