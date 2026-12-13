import type { Metadata } from 'next';

import { AppearanceForm, readAppearance, SettingsPage } from '@/features/settings';
import { can } from '@/shared/lib/security/permissions';
import { requireMember } from '@/shared/lib/security/require-member';

export const metadata: Metadata = { title: 'Appearance' };

export default async function AppearancePage() {
  const member = await requireMember();
  const appearance = await readAppearance();
  return (
    <SettingsPage href="/settings/appearance" bare>
      <AppearanceForm
        appearance={appearance}
        canChangeAccent={can(member.role, 'practice.manage')}
      />
    </SettingsPage>
  );
}
