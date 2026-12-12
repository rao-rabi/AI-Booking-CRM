import { Logo } from '../brand/logo';
import { type Practice, PracticeBadge } from './practice-badge';
import { type NavBadges, SidebarNav } from './sidebar-nav';
import type { SidebarState } from './sidebar-cookie';
import { SidebarToggle } from './sidebar-toggle';

type Props = { practice: Practice; badges: NavBadges; state: SidebarState };

export function Sidebar({ practice, badges, state }: Props) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 bg-sidebar px-3 py-6 motion-safe:transition-[width] lg:flex collapsed:w-[4.5rem]">
      <Logo light className="px-3 collapsed:px-1 collapsed:[&>span:last-child]:sr-only" />
      <SidebarNav badges={badges} />
      <SidebarToggle initial={state} />
      <PracticeBadge practice={practice} />
    </aside>
  );
}
