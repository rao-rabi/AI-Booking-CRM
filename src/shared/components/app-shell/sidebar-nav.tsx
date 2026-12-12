'use client';

import { cn } from 'cn';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { FOOTER_ITEMS, NAV_SECTIONS, type NavItem } from './nav-items';

export type NavBadges = { inbox: number };

function NavLink({
  item,
  badges,
  onNavigate,
}: {
  item: NavItem;
  badges: NavBadges;
  onNavigate?: () => void;
}) {
  const active = usePathname().startsWith(item.href);
  const badge = item.badgeKey ? badges[item.badgeKey] : 0;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        active
          ? 'bg-accent text-accent-foreground'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      <item.icon className="size-4.5" aria-hidden="true" />
      <span className="flex-1">{item.label}</span>
      {badge > 0 ? (
        <span className="rounded-full bg-ai px-2 py-0.5 text-xs font-semibold text-white">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

export function SidebarNav({ badges, onNavigate }: { badges: NavBadges; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex flex-1 flex-col gap-6 overflow-y-auto">
      {NAV_SECTIONS.map((section, index) => (
        <div key={section.title ?? index} className="flex flex-col gap-1">
          {section.title ? (
            <p className="px-3 pb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {section.title}
            </p>
          ) : null}
          {section.items.map((item) => (
            <NavLink key={item.href} item={item} badges={badges} onNavigate={onNavigate} />
          ))}
        </div>
      ))}
      <div className="mt-auto flex flex-col gap-1 border-t pt-4">
        {FOOTER_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} badges={badges} onNavigate={onNavigate} />
        ))}
      </div>
    </nav>
  );
}
