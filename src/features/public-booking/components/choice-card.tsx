'use client';

import type { ReactNode } from 'react';

import { cn } from 'cn';

import { TILT_CLASSES, useTilt } from '../hooks/use-tilt';

type Props = {
  selected?: boolean;
  onSelect: () => void;
  className?: string;
  delay: number;
  children: ReactNode;
};

/** A big, tappable choice that tilts towards the mouse and lifts on hover. */
export function ChoiceCard({ selected, onSelect, className, delay, children }: Props) {
  const tilt = useTilt();
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      style={{ animationDelay: `${delay * 60}ms` }}
      {...tilt}
      className={cn(
        TILT_CLASSES,
        'group relative flex min-h-10 animate-fade-up flex-col overflow-hidden rounded-2xl border bg-card text-left shadow-sm outline-none hover:border-primary/50 hover:shadow-[0_18px_40px_-20px_var(--color-primary)] focus-visible:ring-4 focus-visible:ring-ring/30',
        selected && 'border-primary ring-2 ring-primary/30',
        className,
      )}
    >
      {children}
    </button>
  );
}
