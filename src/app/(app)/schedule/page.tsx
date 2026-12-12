import { getDayView, ScheduleBoard } from '@/features/bookings';

type Props = { searchParams: Promise<{ date?: string; staff?: string; new?: string }> };

export default async function SchedulePage({ searchParams }: Props) {
  const { date, staff, new: openNew } = await searchParams;
  const view = await getDayView(date);
  return (
    // The key remounts the board per day, so optimistic moves never leak between days.
    <ScheduleBoard
      key={view.schedule.date}
      view={view}
      staffParam={staff}
      openNew={openNew === '1'}
    />
  );
}
