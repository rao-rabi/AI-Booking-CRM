import { Users } from 'lucide-react';

import { EmptyState } from '@/shared/components/empty-state';

export default function StaffPage() {
  return (
    <EmptyState
      icon={Users}
      title="Staff"
      description="Your team, their hours and the services they offer will appear here."
    />
  );
}
