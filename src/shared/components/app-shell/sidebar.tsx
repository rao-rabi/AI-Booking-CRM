import { Building2 } from 'lucide-react';

import { Logo } from '../brand/logo';
import { type NavBadges, SidebarNav } from './sidebar-nav';

export type Practice = { name: string; role: 'owner' | 'staff' };

function PracticeCard({ practice }: { practice: Practice }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
      <span className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground">
        <Building2 className="size-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{practice.name}</p>
        <p className="text-xs text-muted-foreground capitalize">{practice.role}</p>
      </div>
    </div>
  );
}

export function Sidebar({ practice, badges }: { practice: Practice; badges: NavBadges }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r bg-card px-4 py-5 lg:flex">
      <Logo className="px-2" />
      <PracticeCard practice={practice} />
      <SidebarNav badges={badges} />
    </aside>
  );
}
