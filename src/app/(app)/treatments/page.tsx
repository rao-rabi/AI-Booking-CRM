import { Stethoscope } from 'lucide-react';

import { EmptyState } from '@/shared/components/empty-state';

export default function TreatmentsPage() {
  return (
    <EmptyState
      icon={Stethoscope}
      title="Treatments"
      description="Your services, prices and durations will be managed here."
    />
  );
}
