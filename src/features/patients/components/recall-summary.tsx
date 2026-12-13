import { Molly } from '@/shared/components/molly/molly';

import type { RecallGroups } from '../use-cases/group-recalls';
import { DOTS, type Tone } from './tones';

const BANDS: { key: keyof RecallGroups; href: string; label: string; tone: Tone }[] = [
  { key: 'overdue', href: '#overdue', label: 'Overdue', tone: 'danger' },
  { key: 'dueSoon', href: '#due-soon', label: 'Due in 30 days', tone: 'warning' },
  { key: 'comingUp', href: '#coming-up', label: 'Coming up', tone: 'primary' },
];

/** The size of the job at a glance; each count jumps to its list. */
export function RecallSummary({ groups }: { groups: RecallGroups }) {
  const overdue = groups.overdue.length;
  return (
    <section
      aria-label="Recalls at a glance"
      className="grid animate-rise items-center gap-5 overflow-hidden rounded-3xl bg-sidebar p-5 text-white sm:p-7 md:grid-cols-[auto_1fr]"
    >
      <div className="flex items-center gap-4">
        <Molly pose={overdue > 0 ? 'point' : 'celebrate'} className="size-20 shrink-0 sm:size-24" />
        <div className="flex flex-col gap-1 md:max-w-56">
          <h2 className="text-xl font-bold tracking-tight">Routine check-ups</h2>
          <p className="text-sm text-sidebar-foreground">
            {overdue > 0
              ? `${overdue} ${overdue === 1 ? 'patient has' : 'patients have'} slipped past their recall.`
              : 'Nobody has slipped past their recall.'}
          </p>
        </div>
      </div>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {BANDS.map((band) => (
          <li key={band.key}>
            <a
              href={band.href}
              className="flex h-full flex-col gap-1 rounded-2xl bg-sidebar-active p-3 transition-transform duration-200 outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand-highlight sm:p-4"
            >
              <span className={`size-2 rounded-full ${DOTS[band.tone]}`} aria-hidden="true" />
              <span className="text-2xl font-bold tabular-nums sm:text-3xl">
                {groups[band.key].length}
              </span>
              <span className="text-xs text-sidebar-foreground sm:text-sm">{band.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
