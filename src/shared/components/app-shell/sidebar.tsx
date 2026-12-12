import { Logo } from '../brand/logo';
import { type Practice, PracticeBadge } from './practice-badge';
import { type NavBadges, SidebarNav } from './sidebar-nav';

export function Sidebar({ practice, badges }: { practice: Practice; badges: NavBadges }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 bg-sidebar px-3 py-6 lg:flex">
      <Logo light className="px-3" />
      <SidebarNav badges={badges} />
      <PracticeBadge practice={practice} />
    </aside>
  );
}
