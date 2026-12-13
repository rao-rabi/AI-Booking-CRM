export type CommandIcon =
  | 'overview'
  | 'diary'
  | 'new-booking'
  | 'patients'
  | 'add-patient'
  | 'recalls'
  | 'waiting-list'
  | 'inbox'
  | 'treatments'
  | 'team'
  | 'settings';

export type Command = { id: CommandIcon; label: string; href: string; keywords: string };

/** Places and tasks the bar can jump to, in the order a front desk reaches for them. */
const COMMANDS: Command[] = [
  {
    id: 'new-booking',
    label: 'New appointment',
    href: '/schedule?new=1',
    keywords: 'book booking add create',
  },
  {
    id: 'diary',
    label: 'Open the Diary',
    href: '/schedule',
    keywords: 'schedule calendar today week',
  },
  {
    id: 'add-patient',
    label: 'Add a patient',
    href: '/patients?new=1',
    keywords: 'new register create',
  },
  {
    id: 'inbox',
    label: 'Open the Inbox',
    href: '/inbox',
    keywords: 'messages whatsapp email molly',
  },
  { id: 'recalls', label: 'Recalls due', href: '/recalls', keywords: 'check-up reminder overdue' },
  {
    id: 'waiting-list',
    label: 'Waiting list',
    href: '/waiting-list',
    keywords: 'cancellation gap earlier',
  },
  { id: 'patients', label: 'All patients', href: '/patients', keywords: 'list search records' },
  { id: 'overview', label: 'Overview', href: '/dashboard', keywords: 'dashboard home insights' },
  {
    id: 'treatments',
    label: 'Treatments and prices',
    href: '/services',
    keywords: 'services nhs bands',
  },
  { id: 'team', label: 'Team and hours', href: '/team', keywords: 'clinicians staff rota' },
  { id: 'settings', label: 'Settings', href: '/settings', keywords: 'theme accent appearance' },
];

/** Commands whose name or keywords contain every word typed, in their usual order. */
export function filterCommands(query: string, commands: Command[] = COMMANDS): Command[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return commands;
  return commands.filter((command) => {
    const text = `${command.label} ${command.keywords}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
