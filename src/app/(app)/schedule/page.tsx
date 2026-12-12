import { CalendarClock } from 'lucide-react';

import { EmptyState } from '@/shared/components/empty-state';

export default function SchedulePage() {
  return (
    <EmptyState
      icon={CalendarClock}
      title="Schedule"
      description="The day view by clinician, with drag to reschedule, arrives in the next release."
    />
  );
}
