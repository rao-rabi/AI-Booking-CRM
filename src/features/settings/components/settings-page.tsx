import type { ReactNode } from 'react';

import { Card } from '@/shared/components/ui/card';

import { SETTINGS_SECTIONS } from '../data/sections';

type Props = {
  href: string;
  canEdit?: boolean;
  /** For forms that bring their own cards. */
  bare?: boolean;
  children: ReactNode;
};

/** A settings page's heading and card; tells non-owners why they can't change anything. */
export function SettingsPage({ href, canEdit = true, bare = false, children }: Props) {
  const section = SETTINGS_SECTIONS.find((s) => s.href === href);
  return (
    <section className="flex flex-col gap-4" aria-labelledby="settings-heading">
      <div>
        <h2 id="settings-heading" className="text-xl font-semibold tracking-tight">
          {section?.label}
        </h2>
        <p className="text-sm text-muted-foreground">{section?.description}</p>
      </div>
      {canEdit ? null : (
        <p className="rounded-md bg-accent px-3 py-2 text-sm">
          Only the practice owner can change these. Ask them if something needs updating.
        </p>
      )}
      {bare ? children : <Card className="p-4 md:p-6">{children}</Card>}
    </section>
  );
}
