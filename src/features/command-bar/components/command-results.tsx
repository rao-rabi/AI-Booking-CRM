import {
  BellRing,
  CalendarClock,
  CalendarPlus,
  Gauge,
  Hourglass,
  MessagesSquare,
  Settings,
  Sparkle,
  Sparkles,
  UserPlus,
  UserRound,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';

import { cn } from 'cn';

import type { CommandIcon } from '../data/commands';

export type Result = {
  key: string;
  label: string;
  detail?: string;
  href: string;
  icon: CommandIcon | 'patient' | 'ask';
  group: 'Patients' | 'Go to' | 'Ask Molly';
};

const ICONS: Record<Result['icon'], LucideIcon> = {
  patient: UserRound,
  ask: Sparkles,
  overview: Gauge,
  diary: CalendarClock,
  'new-booking': CalendarPlus,
  patients: UsersRound,
  'add-patient': UserPlus,
  recalls: BellRing,
  'waiting-list': Hourglass,
  inbox: MessagesSquare,
  treatments: Sparkle,
  team: UsersRound,
  settings: Settings,
};

type Props = {
  id: string;
  results: Result[];
  active: number;
  onHover: (index: number) => void;
  onChoose: (index: number) => void;
};

export const optionId = (listId: string, index: number) => `${listId}-${index}`;

/** The results, grouped, with one highlighted for the keyboard. Renders only from props. */
export function CommandResults({ id, results, active, onHover, onChoose }: Props) {
  return (
    <ul id={id} role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto p-2">
      {results.map((result, index) => {
        const Icon = ICONS[result.icon];
        const firstOfGroup = index === 0 || results[index - 1]!.group !== result.group;
        return (
          <li key={result.key} role="presentation">
            {firstOfGroup ? (
              <p
                className="px-2 pt-2 pb-1 text-xs font-semibold text-muted-foreground"
                aria-hidden="true"
              >
                {result.group}
              </p>
            ) : null}
            <div
              id={optionId(id, index)}
              role="option"
              aria-selected={index === active}
              onMouseMove={() => onHover(index)}
              onClick={() => onChoose(index)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm',
                index === active && 'bg-accent text-foreground',
              )}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{result.label}</span>
              {result.detail ? (
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {result.detail}
                </span>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
