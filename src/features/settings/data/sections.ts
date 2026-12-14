import { PRODUCT_NAME } from '@/shared/lib/brand';
export type SettingsSection = { href: string; label: string; description: string };

/** Every settings page, in menu order. Owner-only pages are read-only for everyone else. */
export const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    href: '/settings/profile',
    label: 'Your profile',
    description: 'Your name as colleagues see it, and your password.',
  },
  {
    href: '/settings/practice',
    label: 'Practice',
    description: 'Your practice’s name, address and contact details, and online booking.',
  },
  {
    href: '/settings/team',
    label: 'Team & access',
    description: 'Who can sign in to your practice, and what each person can do.',
  },
  {
    href: '/settings/hours',
    label: 'Opening hours',
    description: 'When the practice is open. Free times and online booking follow these hours.',
  },
  {
    href: '/settings/appearance',
    label: 'Appearance',
    description: `How ${PRODUCT_NAME} looks for you, and the practice’s accent colour.`,
  },
];
