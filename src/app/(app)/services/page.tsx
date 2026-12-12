import { Sparkle } from 'lucide-react';

import { EmptyState } from '@/shared/components/empty-state';

export default function ServicesPage() {
  return (
    <EmptyState
      icon={Sparkle}
      title="Services"
      description="Your treatments, prices and durations will be managed here."
    />
  );
}
