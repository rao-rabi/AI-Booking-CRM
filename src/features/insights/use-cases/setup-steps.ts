import type { SetupProgress } from '../data/setup-repo';

export type SetupStep = { id: string; title: string; text: string; href: string; done: boolean };

/** The first things a new practice does, in the order that makes the rest work. */
export function setupSteps(progress: SetupProgress): SetupStep[] {
  return [
    {
      id: 'team',
      title: 'Add your clinicians',
      text: 'Dentists and hygienists, with the hours they work.',
      href: '/team',
      done: progress.clinicians > 0,
    },
    {
      id: 'treatments',
      title: 'Add your treatments',
      text: 'Check-ups, hygiene and more, with lengths and prices.',
      href: '/services',
      done: progress.treatments > 0,
    },
    {
      id: 'patients',
      title: 'Add your first patient',
      text: 'Or let them book online and arrive on their own.',
      href: '/patients',
      done: progress.patients > 0,
    },
    {
      id: 'booking',
      title: 'Turn on online booking',
      text: 'Give patients a link to book themselves, any time.',
      href: '/settings/practice',
      done: progress.bookingPage,
    },
  ];
}
