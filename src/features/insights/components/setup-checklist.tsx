import { ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';

import { cn } from 'cn';

import { Molly } from '@/shared/components/molly/molly';

import type { SetupStep } from '../use-cases/setup-steps';
import { ProgressRing } from './progress-ring';

type Props = { practiceName: string; steps: SetupStep[] };

/** Shown to a new practice until the basics are in place; the next step is singled out. */
export function SetupChecklist({ practiceName, steps }: Props) {
  const done = steps.filter((step) => step.done).length;
  const next = steps.find((step) => !step.done)?.id;
  return (
    <section
      aria-labelledby="setup-title"
      className="grid animate-rise gap-6 overflow-hidden rounded-3xl border bg-card p-5 sm:p-7 lg:grid-cols-[18rem_1fr]"
    >
      <div className="flex items-center gap-4 lg:flex-col lg:items-start">
        <Molly pose="point" className="size-20 shrink-0 lg:size-28" />
        <div className="flex flex-col gap-2">
          <h2 id="setup-title" className="text-xl font-bold tracking-tight">
            Let’s get {practiceName} ready
          </h2>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ProgressRing value={done} max={steps.length} />
            {done} of {steps.length} done
          </p>
        </div>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2">
        {steps.map((step, index) => (
          <li key={step.id}>
            <Link
              href={step.href}
              className={cn(
                'group flex h-full items-start gap-3 rounded-2xl border p-4 transition-transform duration-200 outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring',
                step.id === next && 'border-primary bg-accent/60',
                step.done && 'bg-muted/40',
              )}
            >
              <span
                className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold',
                  step.done ? 'bg-success text-white' : 'bg-accent text-primary',
                )}
              >
                {step.done ? <Check className="size-4" aria-label="Done" /> : index + 1}
              </span>
              <span className="flex flex-1 flex-col gap-0.5">
                <span
                  className={cn('font-semibold', step.done && 'text-muted-foreground line-through')}
                >
                  {step.title}
                </span>
                <span className="text-sm text-muted-foreground">{step.text}</span>
                {step.id === next ? (
                  <span className="mt-1 text-xs font-semibold text-primary">Start here</span>
                ) : null}
              </span>
              <ArrowRight
                className="mt-1 size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
