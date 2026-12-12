import { ukDate } from '@/shared/lib/time/format';

import type { Dashboard } from '../use-cases/build-dashboard';
import { AttendanceBar } from './attendance-bar';
import { formatPounds } from './numbers';
import { RevenueBars } from './revenue-bars';
import { Panel } from './panel';
import { StatTiles } from './stat-tiles';
import { TableView } from './table-view';
import { TrendChart } from './trend-chart';
import { UtilisationList } from './utilisation-list';

type Props = { dashboard: Dashboard; days: number };

/** The period's figures: key numbers, then one panel per question a practice owner asks. */
export function InsightsOverview({ dashboard, days }: Props) {
  const trendTitle =
    dashboard.trendBy === 'week' ? 'Appointments per week' : 'Appointments per day';
  const period = `${ukDate(dashboard.from)} to ${ukDate(dashboard.to)}`;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <StatTiles dashboard={dashboard} days={days} />
      <div className="grid gap-4 md:gap-6 xl:grid-cols-3">
        <Panel title={trendTitle} description={period} className="xl:col-span-2">
          <TrendChart points={dashboard.trend} by={dashboard.trendBy} />
          <TableView
            caption={trendTitle}
            headings={[dashboard.trendBy === 'week' ? 'Week from' : 'Day', 'Appointments']}
            rows={dashboard.trend.map((p) => [ukDate(p.day), String(p.booked)])}
          />
        </Panel>
        <Panel title="Attendance" description="How appointments in this period ended">
          <AttendanceBar attendance={dashboard.attendance} />
        </Panel>
      </div>
      <div className="grid gap-4 md:gap-6 xl:grid-cols-2">
        <Panel title="Revenue by treatment" description="Attended appointments at list price">
          {dashboard.services.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No attended appointments in this period yet.
            </p>
          ) : (
            <>
              <RevenueBars services={dashboard.services} />
              <TableView
                caption="Revenue by treatment"
                headings={['Treatment', 'Revenue']}
                rows={dashboard.services.map((s) => [s.name, formatPounds(s.revenuePence)])}
              />
            </>
          )}
        </Panel>
        <Panel title="Clinician utilisation" description="Booked time against working hours">
          <UtilisationList people={dashboard.utilisation} />
        </Panel>
      </div>
    </div>
  );
}
