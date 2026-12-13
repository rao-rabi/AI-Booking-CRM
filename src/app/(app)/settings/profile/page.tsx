import type { Metadata } from 'next';

import { getProfile, PasswordForm, ProfileForm, SettingsPage } from '@/features/settings';
import { Card } from '@/shared/components/ui/card';

export const metadata: Metadata = { title: 'Your profile' };

export default async function ProfilePage() {
  const { profile, email, role } = await getProfile();
  return (
    <div className="flex flex-col gap-6">
      <SettingsPage href="/settings/profile">
        <ProfileForm profile={profile} email={email} role={role} />
      </SettingsPage>
      <Card className="gap-4 p-4 md:p-6">
        <h3 className="font-semibold">Password</h3>
        <PasswordForm />
      </Card>
    </div>
  );
}
