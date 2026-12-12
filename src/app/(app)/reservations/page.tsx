import { CalendarDays } from 'lucide-react';

import { EmptyState } from '@/shared/components/empty-state';

export default function ReservationsPage() {
  return (
    <EmptyState
      icon={CalendarDays}
      title="Reservations calendar"
      description="The day view by staff member, with drag to reschedule, arrives in the next release."
    />
  );
}
