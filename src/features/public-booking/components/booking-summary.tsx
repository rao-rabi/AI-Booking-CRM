import { CalendarDays, Clock, UserRound } from 'lucide-react';

import { ukDate } from '@/shared/lib/time/format';

import { TreatmentIcon } from '@/shared/components/art/treatment-icon';

type Props = { treatment: string; clinician: string; date: string; time: string };

/** What they are about to request, kept in view while they type. */
export function BookingSummary({ treatment, clinician, date, time }: Props) {
  const rows = [
    { icon: UserRound, text: clinician },
    { icon: CalendarDays, text: ukDate(date) },
    { icon: Clock, text: time },
  ];
  return (
    <aside className="flex h-fit flex-col gap-4 rounded-2xl bg-sidebar p-5 text-white">
      <div className="flex items-center gap-3">
        <TreatmentIcon name={treatment} className="size-14" />
        <p className="font-semibold">{treatment}</p>
      </div>
      <ul className="flex flex-col gap-2 text-sm text-sidebar-foreground">
        {rows.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2">
            <Icon className="size-4 text-brand-highlight" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
      <p className="text-xs text-sidebar-muted">
        We hold this time for 15 minutes while you confirm by email.
      </p>
    </aside>
  );
}
