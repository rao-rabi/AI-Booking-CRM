import type { ReactNode } from 'react';

import { SETTINGS_SECTIONS, SettingsNav } from '@/features/settings';

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-[12rem_1fr] md:gap-8">
      <SettingsNav sections={SETTINGS_SECTIONS} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
