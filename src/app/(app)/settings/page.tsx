import { Settings } from 'lucide-react';

import { EmptyState } from '@/shared/components/empty-state';

export default function SettingsPage() {
  return (
    <EmptyState
      icon={Settings}
      title="Settings"
      description="Practice details, opening hours and security settings will live here."
    />
  );
}
