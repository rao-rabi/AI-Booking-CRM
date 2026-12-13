import type { Metadata } from 'next';

import { getPracticeSettings, PracticeDetailsForm, SettingsPage } from '@/features/settings';

export const metadata: Metadata = { title: 'Practice settings' };

export default async function PracticeSettingsPage() {
  const { practice, bookingUrl, canEdit } = await getPracticeSettings();
  return (
    <SettingsPage href="/settings/practice" canEdit={canEdit}>
      <PracticeDetailsForm practice={practice} bookingUrl={bookingUrl} canEdit={canEdit} />
    </SettingsPage>
  );
}
