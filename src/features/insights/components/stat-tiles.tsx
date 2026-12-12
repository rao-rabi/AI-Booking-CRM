import { TrendingDown, TrendingUp } from 'lucide-react';

import type { Dashboard, Metric } from '../use-cases/build-dashboard';
import { describeChange, formatPounds } from './numbers';
import { Sparkline } from './sparkline';

type Tile = {
  label: string;
  metric: Metric;
  show: (value: number) => string;
  unit: 'count' | 'points';
  /** For FTA, going up is bad news. */
  upIsGood: boolean;
};

export function StatTiles({ dashboard, days }: { dashboard: Dashboard; days: number }) {
  const tiles: Tile[] = [
    {
      label: 'Appointments',
      metric: dashboard.appointments,
      show: String,
      unit: 'count',
      upIsGood: true,
    },
    {
      label: 'Revenue',
      metric: dashboard.revenuePence,
      show: formatPounds,
      unit: 'count',
      upIsGood: true,
    },
    {
      label: 'New patients',
      metric: dashboard.newPatients,
      show: String,
      unit: 'count',
      upIsGood: true,
    },
    {
      label: 'FTA rate',
      metric: dashboard.ftaRate,
      show: (v) => `${v}%`,
      unit: 'points',
      upIsGood: false,
    },
  ];
  return (
    <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      {tiles.map((tile) => {
        const change = describeChange(tile.metric.value, tile.metric.previous, tile.unit);
        const good = change.diff === 0 ? null : change.diff > 0 === tile.upIsGood;
        const Icon = change.diff < 0 ? TrendingDown : TrendingUp;
        return (
          <li key={tile.label} className="flex flex-col gap-2 rounded-xl border bg-card p-4 md:p-5">
            <span className="text-sm text-muted-foreground">{tile.label}</span>
            <span className="text-2xl font-bold tracking-tight tabular-nums md:text-3xl">
              {tile.show(tile.metric.value)}
            </span>
            <span className="mt-auto flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <span className="flex flex-col text-xs">
                <span className="flex items-center gap-1 font-medium">
                  {good === null ? null : (
                    <Icon
                      className={good ? 'size-3.5 text-success' : 'size-3.5 text-destructive'}
                      aria-label={good ? 'Better' : 'Worse'}
                    />
                  )}
                  {change.label}
                </span>
                <span className="text-muted-foreground">vs last {days} days</span>
              </span>
              <Sparkline values={tile.metric.spark} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
