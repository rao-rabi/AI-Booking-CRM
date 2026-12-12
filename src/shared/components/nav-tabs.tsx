'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/today', label: 'Today' },
  { href: '/people', label: 'People' },
  { href: '/inbox', label: 'Inbox' },
];

export function NavTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex gap-6">
      {TABS.map((tab) => {
        const active = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            className={`border-b-2 py-1 transition-colors ${
              active ? 'border-vermilion text-ink' : 'border-transparent text-pencil hover:text-ink'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
