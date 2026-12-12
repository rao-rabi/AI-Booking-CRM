import type { ServiceRevenue } from '../data/insights-repo';
import { formatPounds } from './numbers';

/**
 * Attended revenue per treatment, largest first. Plain HTML rather than a chart library:
 * names wrap on a phone and the value always sits at the bar's tip.
 */
export function RevenueBars({ services }: { services: ServiceRevenue[] }) {
  const top = Math.max(...services.map((s) => s.revenuePence), 1);
  return (
    <ul className="flex flex-col gap-3">
      {services.map((service) => (
        <li
          key={service.name}
          className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-[9rem_1fr] sm:items-center sm:gap-3"
          title={`${service.name}: ${formatPounds(service.revenuePence)} from ${service.count} appointments`}
        >
          <span className="truncate text-foreground sm:text-right">{service.name}</span>
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-5 min-w-1 origin-left rounded-r bg-primary transition-[filter] hover:brightness-110 motion-safe:animate-grow"
              style={{ width: `${(service.revenuePence / top) * 82}%` }}
            />
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {formatPounds(service.revenuePence)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
