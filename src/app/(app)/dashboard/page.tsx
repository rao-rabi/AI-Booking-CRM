import { DayOverview, getScheduleView, summariseDay } from '@/features/bookings';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

const greeting = (hour: number) =>
  hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

export default async function DashboardPage() {
  const member = await requireMember();
  const workspace = await getWorkspaceSummary(member);
  const { schedule } = await getScheduleView('day');
  const now = new Date();
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      hour: 'numeric',
      hourCycle: 'h23',
      timeZone: workspace.timeZone,
    }).format(now),
  );
  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: workspace.timeZone,
  }).format(now);

  return (
    <div className="flex flex-col gap-6">
      <section>
        <p className="text-sm text-muted-foreground">{today}</p>
        <h2 className="text-2xl font-bold tracking-tight">{greeting(hour)}</h2>
        <p className="text-sm text-muted-foreground">Here is how {workspace.name} looks today.</p>
      </section>
      <DayOverview
        summary={summariseDay(schedule.bookings, now)}
        schedule={schedule}
        waitingMessages={workspace.waitingMessages}
      />
    </div>
  );
}
