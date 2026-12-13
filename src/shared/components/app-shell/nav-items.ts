import {
  BellRing,
  CalendarClock,
  Gauge,
  Hourglass,
  type LucideIcon,
  MessagesSquare,
  Settings,
  Sparkle,
  UserRound,
  UsersRound,
} from 'lucide-react';

export type NavItem = { href: string; label: string; icon: LucideIcon; badgeKey?: 'inbox' };

export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Front desk',
    items: [
      { href: '/dashboard', label: 'Overview', icon: Gauge },
      { href: '/schedule', label: 'Diary', icon: CalendarClock },
      { href: '/patients', label: 'Patients', icon: UserRound },
      { href: '/recalls', label: 'Recalls', icon: BellRing },
      { href: '/waiting-list', label: 'Waiting list', icon: Hourglass },
      { href: '/inbox', label: 'Inbox', icon: MessagesSquare, badgeKey: 'inbox' },
    ],
  },
  {
    title: 'Practice',
    items: [
      { href: '/services', label: 'Treatments', icon: Sparkle },
      { href: '/team', label: 'Team', icon: UsersRound },
    ],
  },
];

export const FOOTER_ITEMS: NavItem[] = [{ href: '/settings', label: 'Settings', icon: Settings }];

/** The page title shown in the top bar, from the first matching nav item. */
export function titleFor(pathname: string): string {
  const all = [...NAV_SECTIONS.flatMap((section) => section.items), ...FOOTER_ITEMS];
  return all.find((item) => pathname.startsWith(item.href))?.label ?? '';
}
