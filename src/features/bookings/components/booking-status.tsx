import { Badge } from '@/shared/components/ui/badge';

import type { BookingStatus } from '../data/booking-repo';

const STATUS: Record<
  BookingStatus,
  { label: string; variant: 'success' | 'warning' | 'danger' | 'muted' }
> = {
  pending: { label: 'Pending', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  completed: { label: 'Attended', variant: 'muted' },
  no_show: { label: 'FTA', variant: 'danger' },
  cancelled: { label: 'Cancelled', variant: 'muted' },
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const { label, variant } = STATUS[status];
  return (
    <Badge variant={variant} title={status === 'no_show' ? 'Failed to attend' : undefined}>
      {label}
    </Badge>
  );
}
