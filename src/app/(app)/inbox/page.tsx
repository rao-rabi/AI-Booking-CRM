import { MessagesSquare } from 'lucide-react';

import { EmptyState } from '@/shared/components/empty-state';

export default function InboxPage() {
  return (
    <EmptyState
      icon={MessagesSquare}
      title="AI Inbox"
      description="Incoming messages turned into proposed bookings for you to approve arrive in a later release."
    />
  );
}
