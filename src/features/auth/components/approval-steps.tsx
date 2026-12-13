import { Check, Hourglass, Rocket, X } from 'lucide-react';

import { cn } from 'cn';

type StepState = 'done' | 'current' | 'next' | 'stopped';
export type ApprovalStep = { title: string; detail: string; state: StepState };

const NODES: Record<StepState, string> = {
  done: 'bg-success text-white',
  current: 'bg-primary text-primary-foreground ring-4 ring-accent',
  next: 'border-2 border-dashed border-border bg-card text-muted-foreground',
  stopped: 'bg-destructive text-white',
};

const ICONS = { done: Check, current: Hourglass, next: Rocket, stopped: X };

/** Where the request is: a vertical list on phones, a line of steps on wider screens. */
export function ApprovalSteps({ steps }: { steps: ApprovalStep[] }) {
  return (
    <ol className="grid gap-5 md:grid-cols-4 md:gap-3">
      {steps.map((step, index) => {
        const Icon = ICONS[step.state];
        return (
          <li
            key={step.title}
            aria-current={step.state === 'current' ? 'step' : undefined}
            className="relative flex gap-4 md:flex-col md:items-center md:text-center"
          >
            {index < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-11 bottom-[-1.25rem] left-5 w-0.5 md:top-5 md:right-[-50%] md:bottom-auto md:left-[calc(50%+1.5rem)] md:h-0.5 md:w-auto',
                  step.state === 'done' ? 'bg-success' : 'bg-border',
                )}
              />
            ) : null}
            <span
              className={cn(
                'relative z-10 grid size-10 shrink-0 place-items-center rounded-full',
                NODES[step.state],
                step.state === 'current' && 'animate-glow',
              )}
            >
              <Icon className="size-4.5" aria-hidden="true" />
            </span>
            <span className="flex flex-col gap-0.5 pt-1 md:pt-0">
              <span className="font-semibold">{step.title}</span>
              <span className="text-sm text-muted-foreground">{step.detail}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
