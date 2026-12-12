'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { formatDate, ukDate } from '@/shared/lib/time/format';

import type { TrendPoint } from '../use-cases/build-dashboard';
import { useReducedMotion } from '../hooks/use-reduced-motion';
import { ChartTooltip } from './chart-tooltip';

const TICK = { fill: 'var(--color-muted-foreground)', fontSize: 12 };
const shortDay = (day: string) => formatDate(day, { day: 'numeric', month: 'short' });
const plural = (count: number) => `${count} appointment${count === 1 ? '' : 's'}`;

type Props = { points: TrendPoint[]; by: 'day' | 'week' };

/** Appointments booked per day or week: one series, so no legend. */
export function TrendChart({ points, by }: Props) {
  const title = by === 'week' ? (day: string) => `Week from ${ukDate(day)}` : ukDate;
  const reduced = useReducedMotion();
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeWidth={1} />
          <XAxis
            dataKey="day"
            tickFormatter={shortDay}
            tick={TICK}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis allowDecimals={false} tick={TICK} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ stroke: 'var(--color-muted-foreground)', strokeDasharray: '3 3' }}
            content={<ChartTooltip title={title} value={plural} />}
          />
          <Area
            dataKey="booked"
            name="Appointments"
            type="monotone"
            stroke="var(--color-primary)"
            strokeWidth={2}
            fill="var(--color-primary)"
            fillOpacity={0.1}
            activeDot={{ r: 4, stroke: 'var(--color-card)', strokeWidth: 2 }}
            isAnimationActive={!reduced}
            animationDuration={700}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
