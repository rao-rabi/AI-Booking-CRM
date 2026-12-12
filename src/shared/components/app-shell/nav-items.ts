import {
  CalendarDays,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  Settings,
  Stethoscope,
  UserRound,
  Users,
} from 'lucide-react';

export type NavItem = { href: string; label: string; icon: LucideIcon; badgeKey?: 'inbox' };

export const NAV_SECTIONS: { title?: string; items: NavItem[] }[] = [
  { items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    title: 'Clinic',
    items: [
      { href: '/reservations', label: 'Reservations', icon: CalendarDays },
      { href: '/patients', label: 'Patients', icon: UserRound },
      { href: '/treatments', label: 'Treatments', icon: Stethoscope },
      { href: '/staff', label: 'Staff', icon: Users },
    ],
  },
  {
    title: 'Communication',
    items: [{ href: '/inbox', label: 'AI Inbox', icon: Inbox, badgeKey: 'inbox' }],
  },
];

export const FOOTER_ITEMS: NavItem[] = [{ href: '/settings', label: 'Settings', icon: Settings }];

/** The page title shown in the top bar, from the first matching nav item. */
export function titleFor(pathname: string): string {
  const all = [...NAV_SECTIONS.flatMap((section) => section.items), ...FOOTER_ITEMS];
  return all.find((item) => pathname.startsWith(item.href))?.label ?? '';
}
