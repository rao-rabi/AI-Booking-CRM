import { Skeleton } from '../ui/skeleton';
import { SkeletonCard, SkeletonHeading, SkeletonPage } from './skeleton-page';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export function GenericSkeleton() {
  return (
    <SkeletonPage>
      <SkeletonHeading />
      <SkeletonCard lines={4} />
      <SkeletonCard lines={2} />
    </SkeletonPage>
  );
}

export function OverviewSkeleton() {
  return (
    <SkeletonPage>
      <SkeletonHeading />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {range(4).map((i) => (
          <div key={i} className="space-y-3 rounded-xl border bg-card p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Skeleton className="h-72 rounded-xl" />
        <SkeletonCard lines={4} />
      </div>
    </SkeletonPage>
  );
}

export function ListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <SkeletonPage>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SkeletonHeading />
        <Skeleton className="h-10 w-36" />
      </div>
      <Skeleton className="h-10 w-full max-w-sm" />
      <div className="divide-y rounded-xl border bg-card">
        {range(rows).map((i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-40 max-w-full" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
            <Skeleton className="hidden h-6 w-20 sm:block" />
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}

export function DiarySkeleton() {
  return (
    <SkeletonPage>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-9 w-40" />
      </div>
      <div className="grid grid-cols-[3rem_1fr] gap-2 rounded-xl border bg-card p-4">
        {range(9).map((i) => (
          <div key={i} className="contents">
            <Skeleton className="h-3 w-10" />
            <Skeleton className={i % 3 === 1 ? 'h-14' : 'h-14 opacity-40'} />
          </div>
        ))}
      </div>
    </SkeletonPage>
  );
}

export function RecordSkeleton() {
  return (
    <SkeletonPage>
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 shrink-0 rounded-full" />
        <SkeletonHeading />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {range(4).map((i) => (
          <Skeleton key={i} className="h-9 w-24 shrink-0" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} />
      </div>
    </SkeletonPage>
  );
}

export function FormSkeleton() {
  return (
    <SkeletonPage>
      <SkeletonHeading />
      <div className="space-y-5 rounded-xl border bg-card p-6">
        {range(3).map((i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
        <Skeleton className="h-10 w-32" />
      </div>
    </SkeletonPage>
  );
}
