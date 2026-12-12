import { Check } from 'lucide-react';

import { cn } from 'cn';

import type { Step } from '../hooks/use-booking-flow';

const STEPS: { step: Step; label: string }[] = [
  { step: 'treatment', label: 'Treatment' },
  { step: 'clinician', label: 'Clinician' },
  { step: 'time', label: 'Time' },
  { step: 'details', label: 'Your details' },
];

/** Where the patient is: done steps get a tick, the line fills as they go. */
export function Stepper({ current }: { current: Step }) {
  const index = current === 'done' ? STEPS.length : STEPS.findIndex((s) => s.step === current);
  return (
    <ol className="relative grid grid-cols-4 gap-2" aria-label="Booking steps">
      <span
        aria-hidden="true"
        className="absolute top-4 right-[12.5%] left-[12.5%] h-0.5 bg-border"
      />
      <span
        aria-hidden="true"
        className="absolute top-4 left-[12.5%] h-0.5 origin-left bg-primary transition-transform duration-500"
        style={{ width: '75%', transform: `scaleX(${Math.min(index, 3) / 3})` }}
      />
      {STEPS.map(({ step, label }, i) => (
        <li
          key={step}
          className="relative flex flex-col items-center gap-2 text-center"
          aria-current={i === index ? 'step' : undefined}
        >
          <span
            className={cn(
              'grid size-8 place-items-center rounded-full border-2 bg-card text-sm font-semibold transition-colors duration-300',
              i < index && 'border-primary bg-primary text-primary-foreground',
              i === index && 'border-primary text-primary',
              i > index && 'text-muted-foreground',
            )}
          >
            {i < index ? <Check className="size-4" aria-hidden="true" /> : i + 1}
          </span>
          <span
            className={cn(
              'text-xs font-medium',
              i === index ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {label}
          </span>
        </li>
      ))}
    </ol>
  );
}
