'use client';

import type { TooltipContentProps } from 'recharts';

type Props = Partial<TooltipContentProps<number, string>> & {
  title: (label: string) => string;
  value: (value: number) => string;
};

/** The hover card every chart shares: what the point is, then its value in text colours. */
export function ChartTooltip({ active, payload, label, title, value }: Props) {
  const entry = payload?.[0];
  if (!active || !entry || typeof entry.value !== 'number') return null;
  const heading = String(label ?? entry.payload?.name ?? '');
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
      <p className="text-muted-foreground">{title(heading)}</p>
      <p className="font-semibold tabular-nums">{value(entry.value)}</p>
    </div>
  );
}
