import { UsersRound } from 'lucide-react';

import { EmptyState } from '@/shared/components/empty-state';

export default function TeamPage() {
  return (
    <EmptyState
      icon={UsersRound}
      title="Team"
      description="Your clinicians, their hours and the services they offer will appear here."
    />
  );
}
