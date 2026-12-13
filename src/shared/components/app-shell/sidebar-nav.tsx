'use client';

import { cn } from 'cn';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Molly } from '../molly/molly';
import { FOOTER_ITEMS, NAV_SECTIONS, type NavItem } from './nav-items';

export type NavBadges = { inbox: number };

type LinkProps = { item: NavItem; badges: NavBadges; onNavigate?: () => void };

function NavLink({ item, badges, onNavigate }: LinkProps) {
  const active = usePathname().startsWith(item.href);
  const badge = item.badgeKey ? badges[item.badgeKey] : 0;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      title={item.label}
      className={cn(
        'relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-highlight collapsed:justify-center collapsed:px-0',
        active
          ? 'bg-sidebar-active text-white before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-brand-highlight'
          : 'text-sidebar-foreground hover:bg-sidebar-active/60 hover:text-white',
      )}
    >
      <item.icon className="size-4.5" aria-hidden="true" />
      <span className="flex-1 collapsed:sr-only">{item.label}</span>
      {badge > 0 ? (
        <span
          className="flex min-w-6 items-center gap-1 rounded-full bg-ai py-0.5 pr-2 pl-0.5 text-xs font-semibold text-white collapsed:absolute collapsed:top-0.5 collapsed:right-1 collapsed:min-w-4 collapsed:px-1 collapsed:py-0 collapsed:text-[0.625rem]"
          aria-label={`${badge} waiting for Molly's help`}
        >
          <Molly pose="wave" still className="size-4 rounded-full bg-white/90 collapsed:hidden" />
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

export function SidebarNav({ badges, onNavigate }: { badges: NavBadges; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex flex-1 flex-col gap-7 overflow-y-auto">
      {NAV_SECTIONS.map((section) => (
        <div key={section.title} className="flex flex-col gap-0.5">
          <p className="px-3 pb-2 text-[0.6875rem] font-semibold tracking-[0.12em] text-sidebar-muted uppercase collapsed:sr-only">
            {section.title}
          </p>
          {section.items.map((item) => (
            <NavLink key={item.href} item={item} badges={badges} onNavigate={onNavigate} />
          ))}
        </div>
      ))}
      <div className="mt-auto flex flex-col gap-0.5">
        {FOOTER_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} badges={badges} onNavigate={onNavigate} />
        ))}
      </div>
    </nav>
  );
}
