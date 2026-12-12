'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { useSidebarCollapse } from '../../hooks/use-sidebar-collapse';
import type { SidebarState } from './sidebar-cookie';

export function SidebarToggle({ initial }: { initial: SidebarState }) {
  const { collapsed, toggle } = useSidebarCollapse(initial);
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const label = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={!collapsed}
      aria-label={label}
      title={label}
      className="flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-sidebar-foreground transition-colors outline-none hover:bg-sidebar-active/60 hover:text-white focus-visible:ring-2 focus-visible:ring-brand-highlight collapsed:justify-center collapsed:px-0"
    >
      <Icon className="size-4.5 shrink-0" aria-hidden="true" />
      <span className="collapsed:sr-only">Collapse</span>
    </button>
  );
}
