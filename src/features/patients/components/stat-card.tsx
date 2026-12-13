import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from 'cn';

const TONES = {
  primary: 'bg-accent text-primary',
  warning: 'bg-warning-soft text-warning',
  success: 'bg-success-soft text-success',
  danger: 'bg-destructive-soft text-destructive',
} as const;

type Props = {
  href: string;
  active: boolean;
  label: string;
  /** What fits beside the icon on a phone. */
  shortLabel?: string;
  count: number;
  icon: LucideIcon;
  tone: keyof typeof TONES;
  className?: string;
  children?: ReactNode;
};

/** A head count that is also a filter: clicking it shows those patients below. */
export function StatCard({
  href,
  active,
  label,
  shortLabel,
  count,
  icon: Icon,
  tone,
  className,
  children,
}: Props) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group relative flex flex-col gap-1 rounded-2xl border bg-card p-3 outline-none sm:p-5',
        'transition-transform duration-200 ease-out hover:-translate-y-0.5',
        // The lift's shadow fades in with opacity, so hovering never repaints the layout.
        'after:pointer-events-none after:absolute after:inset-0 after:rounded-2xl after:opacity-0 after:shadow-lg after:transition-opacity hover:after:opacity-100',
        'focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-primary aria-[current=page]:ring-1 aria-[current=page]:ring-primary',
        className,
      )}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground sm:text-sm">
          {shortLabel ? <span className="sm:hidden">{shortLabel}</span> : null}
          <span className={shortLabel ? 'hidden sm:inline' : undefined}>{label}</span>
        </span>
        <span
          className={cn(
            'grid size-7 shrink-0 place-items-center rounded-lg transition-transform duration-200 group-hover:scale-110 sm:size-9 sm:rounded-xl',
            TONES[tone],
          )}
        >
          <Icon className="size-4 sm:size-[1.125rem]" aria-hidden="true" />
        </span>
      </span>
      <span className="text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
        {count}
      </span>
      {children}
    </Link>
  );
}
