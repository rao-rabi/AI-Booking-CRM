import { DayOverview, getScheduleView, summariseDay } from '@/features/bookings';
import {
  BookingLinkPanel,
  getDashboard,
  InboxSnapshot,
  InsightsOverview,
  MiniCalendar,
  Panel,
  parseRange,
  RangeFilter,
  getSetupSteps,
  SetupChecklist,
} from '@/features/insights';
import { requireMember } from '@/shared/lib/security/require-member';
import { formatDate } from '@/shared/lib/time/format';
import { minuteOfDay } from '@/shared/lib/time/zoned';
import { bookingPageUrl } from '@/shared/lib/url/app-url';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

const greeting = (hour: number) =>
  hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

type Props = { searchParams: Promise<{ range?: string | string[] }> };

export default async function DashboardPage({ searchParams }: Props) {
  const member = await requireMember();
  const days = parseRange((await searchParams).range);
  const [workspace, { schedule }, view, setup] = await Promise.all([
    getWorkspaceSummary(member),
    getScheduleView('day'),
    getDashboard(days),
    getSetupSteps(),
  ]);
  const hour = Math.floor(minuteOfDay(new Date(), workspace.timeZone) / 60);

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {formatDate(view.today, { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h2 className="text-2xl font-bold tracking-tight">{greeting(hour)}</h2>
          <p className="text-sm text-muted-foreground">Here is how {workspace.name} is doing.</p>
        </div>
        <RangeFilter days={days} />
      </section>
      {setup ? <SetupChecklist practiceName={workspace.name} steps={setup} /> : null}
      {workspace.bookingSlug ? (
        <BookingLinkPanel url={bookingPageUrl(workspace.bookingSlug)} />
      ) : null}
      <InsightsOverview dashboard={view.dashboard} days={days} />
      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <div className="lg:col-span-2 xl:col-span-1">
          <DayOverview summary={summariseDay(schedule.bookings, new Date())} schedule={schedule} />
        </div>
        <Panel title="This month">
          <MiniCalendar today={view.today} bookedDays={view.bookedDays} />
        </Panel>
        <Panel title="Inbox">
          <InboxSnapshot waiting={workspace.waitingMessages} />
        </Panel>
      </div>
    </div>
  );
}
