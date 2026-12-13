import { can } from '@/shared/lib/security/permissions';
import { AppearanceForm, readAppearance } from '@/features/settings';
import { requireMember } from '@/shared/lib/security/require-member';

export default async function SettingsPage() {
  const member = await requireMember();
  const appearance = await readAppearance();

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <section>
        <h2 className="text-2xl font-bold tracking-tight">Appearance</h2>
        <p className="text-sm text-muted-foreground">
          Choose how Dentora looks. Practice details and opening hours will follow here.
        </p>
      </section>
      <AppearanceForm
        appearance={appearance}
        canChangeAccent={can(member.role, 'practice.manage')}
      />
    </div>
  );
}
