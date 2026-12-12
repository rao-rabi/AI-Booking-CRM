import Link from 'next/link';

import { cn } from 'cn';

import { RANGES } from '../data/range';

/** The period every chart below follows, kept in the URL so it can be shared and reloaded. */
export function RangeFilter({ days }: { days: number }) {
  return (
    <nav aria-label="Period" className="inline-flex rounded-lg border bg-card p-1">
      {RANGES.map((range) => (
        <Link
          key={range}
          href={`/dashboard?range=${range}`}
          scroll={false}
          aria-current={range === days ? 'page' : undefined}
          className={cn(
            'inline-flex h-9 min-w-16 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
            range === days
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground',
          )}
        >
          {range} days
        </Link>
      ))}
    </nav>
  );
}
