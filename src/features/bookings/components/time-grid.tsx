'use client';

import { cn } from 'cn';

import type { TimeChoice } from '../use-cases/time-choices';

type Props = { choices: TimeChoice[]; value: string; onChange: (time: string) => void };

const GROUPS = [
  { label: 'Morning', test: (t: string) => t < '12:00' },
  { label: 'Afternoon', test: (t: string) => t >= '12:00' && t < '17:00' },
  { label: 'Evening', test: (t: string) => t >= '17:00' },
];

/** Only times inside the clinician's hours exist here; taken ones are shown but cannot be picked. */
export function TimeGrid({ choices, value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {GROUPS.map((group) => {
        const times = choices.filter((c) => c.state !== 'past' && group.test(c.time));
        if (times.length === 0) return null;
        return (
          <fieldset key={group.label} className="flex flex-col gap-2">
            <legend className="mb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {group.label}
            </legend>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {times.map((choice) => {
                const taken = choice.state === 'taken';
                return (
                  <button
                    key={choice.time}
                    type="button"
                    disabled={taken}
                    aria-pressed={choice.time === value}
                    title={
                      taken
                        ? 'Already booked'
                        : choice.state === 'unchecked'
                          ? 'Checked when you save'
                          : undefined
                    }
                    onClick={() => onChange(choice.time)}
                    className={cn(
                      'h-9 rounded-md border text-sm tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                      choice.time === value
                        ? 'border-primary bg-primary font-semibold text-primary-foreground'
                        : 'hover:border-primary/50 hover:bg-accent',
                      taken &&
                        'cursor-not-allowed border-dashed text-muted-foreground/60 line-through hover:border-border hover:bg-transparent',
                    )}
                  >
                    {choice.time}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
