import { getScheduleView, ScheduleBoard } from '@/features/bookings';

type Props = {
  searchParams: Promise<{ view?: string; date?: string; staff?: string; new?: string }>;
};

export default async function SchedulePage({ searchParams }: Props) {
  const { view, date, staff, new: openNew } = await searchParams;
  // Week is the default: it is what a front desk plans with.
  const data = await getScheduleView(view === 'day' ? 'day' : 'week', date);
  return (
    // The key remounts the board per range, so optimistic moves never leak between views.
    <ScheduleBoard
      key={`${data.mode}-${data.schedule.date}`}
      view={data}
      staff={staff}
      openNew={openNew === '1'}
    />
  );
}
