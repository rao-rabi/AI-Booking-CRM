import type { ReactNode } from 'react';

import { cn } from 'cn';

import { Skeleton } from '../ui/skeleton';

/** Wraps every loading screen so screen readers hear one "Loading" and nothing else. */
export function SkeletonPage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={cn('space-y-6', className)}>
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true" className="space-y-6">
        {children}
      </div>
    </div>
  );
}

export function SkeletonHeading() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-4 w-72 max-w-full" />
    </div>
  );
}

export function SkeletonCard({ className, lines = 3 }: { className?: string; lines?: number }) {
  return (
    <div className={cn('space-y-3 rounded-xl border bg-card p-6', className)}>
      <Skeleton className="h-5 w-40" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn('h-4', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  );
}
